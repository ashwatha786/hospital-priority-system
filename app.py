import os
import json
import math
import uuid
from datetime import datetime, date, timedelta
from flask import Flask, request, jsonify, send_from_directory

app = Flask(__name__, static_folder='static', static_url_path='/static')

DATA_FILE = os.path.join(os.path.dirname(__file__), 'database.json')

INTENSITY_RANGE_MIN = 1
INTENSITY_RANGE_MAX = 5

RISK_TIERS = {
    'LOW': {'maxScore': 10.0, 'label': 'Low Risk'},
    'MODERATE': {'maxScore': 25.0, 'label': 'Moderate Risk'},
    'SEVERE': {'maxScore': 50.0, 'label': 'Severe Risk'},
    'CRITICAL': {'maxScore': float('inf'), 'label': 'Critical Risk'}
}

# --- Clinical Severity Score Engine (Logarithmic Chronicity Model) ---

def normalize_symptom(symptom):
    intensity = float(symptom.get('intensity', 1))
    intensity = max(INTENSITY_RANGE_MIN, min(intensity, INTENSITY_RANGE_MAX))
    days = max(1.0, float(symptom.get('days', 1)))
    weight = max(0.1, float(symptom.get('weight', 1.0)))
    name = symptom.get('name', 'Unspecified Symptom')
    return {'name': name, 'intensity': intensity, 'days': days, 'weight': weight}


def calculate_logarithmic_score(symptoms_list):
    """Score = sum(Intensity * (1 + ln(Days)) * Weight)"""
    total = 0.0
    for item in symptoms_list:
        s = normalize_symptom(item)
        time_factor = 1.0 + math.log(s['days'])
        total += s['intensity'] * time_factor * s['weight']
    return round(total, 2)


def get_risk_tier(score):
    if score <= RISK_TIERS['LOW']['maxScore']:
        return RISK_TIERS['LOW']['label']
    if score <= RISK_TIERS['MODERATE']['maxScore']:
        return RISK_TIERS['MODERATE']['label']
    if score <= RISK_TIERS['SEVERE']['maxScore']:
        return RISK_TIERS['SEVERE']['label']
    return RISK_TIERS['CRITICAL']['label']


def evaluate_patient_severity(symptoms_list):
    if not symptoms_list:
        return {'severityScore': 0.0, 'riskLevel': 'Low Risk'}
    score = calculate_logarithmic_score(symptoms_list)
    return {
        'severityScore': score,
        'riskLevel': get_risk_tier(score)
    }


def get_slot_timing(slot_index):
    start_hour = 9
    total_minutes = slot_index * 20
    hour = start_hour + (total_minutes // 60)
    minutes = total_minutes % 60
    period = "PM" if hour >= 12 else "AM"
    disp_hour = hour - 12 if hour > 12 else hour
    return f"{disp_hour}:{minutes:02d} {period}"


# --- Initial Seed Data (Kangeyam Multi Speciality Hospital) ---
def generate_initial_data():
    doctor_catalog = {
        "General Medicine": [
            {"name": "Dr. Rajesh Sharma", "designation": "Senior Consultant Physician", "qualifications": "MBBS, MD (Internal Medicine), FACP", "experience": 18, "opd": "OPD-101"},
            {"name": "Dr. Sunita Deshmukh", "designation": "Consultant Physician", "qualifications": "MBBS, DNB (Gen Medicine)", "experience": 12, "opd": "OPD-102"},
            {"name": "Dr. Arvind Menon", "designation": "Associate Consultant", "qualifications": "MBBS, MD (Medicine)", "experience": 8, "opd": "OPD-103"},
            {"name": "Dr. Kavita Joshi", "designation": "Family Medicine Specialist", "qualifications": "MBBS, MRCGP", "experience": 10, "opd": "OPD-104"},
            {"name": "Dr. Pradeep Nair", "designation": "Junior Consultant", "qualifications": "MBBS, MD (Gen Med)", "experience": 6, "opd": "OPD-105"}
        ],
        "Cardiology": [
            {"name": "Dr. Vikram Sethi", "designation": "Chief Interventional Cardiologist", "qualifications": "MBBS, MD, DM (Cardiology), FESC", "experience": 22, "opd": "OPD-201"},
            {"name": "Dr. Ananya Roy", "designation": "Senior Cardiologist", "qualifications": "MBBS, MD (Med), DNB (Cardio)", "experience": 15, "opd": "OPD-202"},
            {"name": "Dr. Rohan Verma", "designation": "Electrophysiologist & Cardiologist", "qualifications": "MBBS, MD, DM (Cardiology)", "experience": 11, "opd": "OPD-203"},
            {"name": "Dr. Meera Nambiar", "designation": "Cardiologist", "qualifications": "MBBS, MD, DNB (Cardio)", "experience": 9, "opd": "OPD-204"},
            {"name": "Dr. Siddharth Malhotra", "designation": "Associate Cardiologist", "qualifications": "MBBS, MD (Cardiology)", "experience": 7, "opd": "OPD-205"}
        ],
        "Neurology": [
            {"name": "Dr. Anand Kulkarni", "designation": "Head of Neurosciences", "qualifications": "MBBS, MD, DM (Neurology), FINR", "experience": 20, "opd": "OPD-301"},
            {"name": "Dr. Shreya Gupta", "designation": "Senior Neurologist", "qualifications": "MBBS, MD (Med), DM (Neuro)", "experience": 14, "opd": "OPD-302"},
            {"name": "Dr. Tariq Ahmed", "designation": "Stroke & Neuro Specialist", "qualifications": "MBBS, MD, DNB (Neurology)", "experience": 10, "opd": "OPD-303"},
            {"name": "Dr. Pooja Singhania", "designation": "Consultant Neurologist", "qualifications": "MBBS, DM (Neurology)", "experience": 8, "opd": "OPD-304"},
            {"name": "Dr. Karthik Sundaram", "designation": "Associate Neurologist", "qualifications": "MBBS, MD, DM (Neuro)", "experience": 6, "opd": "OPD-305"}
        ],
        "Orthopedics": [
            {"name": "Dr. Harish Chandra", "designation": "Chief Orthopedic & Joint Surgeon", "qualifications": "MBBS, MS (Ortho), MCh (Ortho)", "experience": 24, "opd": "OPD-401"},
            {"name": "Dr. Neha Bhasin", "designation": "Spine & Trauma Specialist", "qualifications": "MBBS, MS (Orthopedics)", "experience": 13, "opd": "OPD-402"},
            {"name": "Dr. Amitav Ghosh", "designation": "Arthroscopy Specialist", "qualifications": "MBBS, DNB (Ortho), FISM", "experience": 11, "opd": "OPD-403"},
            {"name": "Dr. Divya Ramesh", "designation": "Consultant Orthopedist", "qualifications": "MBBS, MS (Ortho)", "experience": 9, "opd": "OPD-404"},
            {"name": "Dr. Gaurav Kapoor", "designation": "Associate Orthopedist", "qualifications": "MBBS, DNB (Orthopedics)", "experience": 5, "opd": "OPD-405"}
        ],
        "Pediatrics": [
            {"name": "Dr. Radhika Iyer", "designation": "Head of Pediatric Medicine", "qualifications": "MBBS, MD (Pediatrics), FIAP", "experience": 19, "opd": "OPD-501"},
            {"name": "Dr. Alok Nath", "designation": "Senior Neonatologist", "qualifications": "MBBS, MD (Ped), DM (Neonatology)", "experience": 16, "opd": "OPD-502"},
            {"name": "Dr. Swati Sen", "designation": "Pediatric Critical Care Specialist", "qualifications": "MBBS, DNB (Pediatrics)", "experience": 10, "opd": "OPD-503"},
            {"name": "Dr. Varun Chadha", "designation": "Consultant Pediatrician", "qualifications": "MBBS, MD (Pediatrics)", "experience": 8, "opd": "OPD-504"},
            {"name": "Dr. Ritu Aggarwal", "designation": "Associate Pediatrician", "qualifications": "MBBS, DCH, DNB", "experience": 6, "opd": "OPD-505"}
        ],
        "Gynecology": [
            {"name": "Dr. Shalini Bansal", "designation": "Director of Obstetrics & Gynae", "qualifications": "MBBS, MS (OBG), FICOG", "experience": 23, "opd": "OPD-601"},
            {"name": "Dr. Priyanka Chopra", "designation": "Senior Gynecologist & Laparoscopic Surgeon", "qualifications": "MBBS, MD (OBG), MRCOG", "experience": 14, "opd": "OPD-602"},
            {"name": "Dr. Deepa Natarajan", "designation": "High-Risk Pregnancy Specialist", "qualifications": "MBBS, DNB (OBG)", "experience": 12, "opd": "OPD-603"},
            {"name": "Dr. Sneha Patil", "designation": "Consultant Gynecologist", "qualifications": "MBBS, MS (OBG)", "experience": 8, "opd": "OPD-604"},
            {"name": "Dr. Tanya Oberoi", "designation": "Associate Gynecologist", "qualifications": "MBBS, DGO, DNB", "experience": 5, "opd": "OPD-605"}
        ],
        "Ophthalmology": [
            {"name": "Dr. Sanjeev Khurana", "designation": "Chief Eye Surgeon & Vitreo-Retina", "qualifications": "MBBS, MS (Ophthalmology), FRCS", "experience": 21, "opd": "OPD-701"},
            {"name": "Dr. Archana Pillai", "designation": "Senior Cornea & Refractive Surgeon", "qualifications": "MBBS, MD (Ophthal), DNB", "experience": 15, "opd": "OPD-702"},
            {"name": "Dr. Manish Mathur", "designation": "Glaucoma & Cataract Specialist", "qualifications": "MBBS, MS (Ophth)", "experience": 10, "opd": "OPD-703"},
            {"name": "Dr. Payal Somani", "designation": "Consultant Ophthalmologist", "qualifications": "MBBS, DO, DNB", "experience": 8, "opd": "OPD-704"},
            {"name": "Dr. Nikhil Bajaj", "designation": "Associate Eye Specialist", "qualifications": "MBBS, MS (Ophthalmology)", "experience": 6, "opd": "OPD-705"}
        ],
        "ENT": [
            {"name": "Dr. Brijesh Mittal", "designation": "Head of ENT & Head-Neck Surgery", "qualifications": "MBBS, MS (ENT), AO-FACS", "experience": 22, "opd": "OPD-801"},
            {"name": "Dr. Preeti Saxena", "designation": "Senior Otologist & Cochlear Surgeon", "qualifications": "MBBS, MS (ENT), DLO", "experience": 16, "opd": "OPD-802"},
            {"name": "Dr. Rahul Mahajan", "designation": "Rhinology & Sinus Surgeon", "qualifications": "MBBS, DNB (ENT)", "experience": 11, "opd": "OPD-803"},
            {"name": "Dr. Smita Kulkarni", "designation": "Consultant ENT Specialist", "qualifications": "MBBS, MS (ENT)", "experience": 9, "opd": "OPD-804"},
            {"name": "Dr. Vivek Varma", "designation": "Associate ENT Specialist", "qualifications": "MBBS, DLO, DNB", "experience": 6, "opd": "OPD-805"}
        ]
    }
    
    doctors = []
    for spec, doc_list in doctor_catalog.items():
        for i, d in enumerate(doc_list):
            doc_id = f"doc_{spec[:3].lower()}_{i+1}"
            doctors.append({
                "id": doc_id,
                "name": d["name"],
                "speciality": spec,
                "designation": d["designation"],
                "qualifications": d["qualifications"],
                "experience": f"{d['experience']} Years Exp.",
                "experienceYears": d["experience"],
                "opdRoom": d["opd"],
                "status": "Available",
                "maxDailyCapacity": 20
            })
            
    today = date.today()
    target_date_1 = (today + timedelta(days=2)).isoformat()
    
    sample_patients = [
        {
            "id": f"app_{uuid.uuid4().hex[:8]}",
            "patientName": "Ramesh Chandra",
            "dob": "1954-04-12",
            "age": 72,
            "gender": "Male",
            "bloodGroup": "B+",
            "contact": "+91 9845012345",
            "speciality": "Cardiology",
            "selectedSymptoms": [
                {"id": "cd1", "name": "Chest pain", "intensity": 5, "weight": 2.0, "days": 1},
                {"id": "cd2", "name": "Pain spreading to left arm or jaw", "intensity": 5, "weight": 2.0, "days": 1},
                {"id": "cd3", "name": "Shortness of breath with light walking", "intensity": 4, "weight": 1.6, "days": 1}
            ],
            "otherSymptom": "Profuse sweating and anxiety",
            "note": "Severe crushing chest pain started recently",
            "durationDays": 1,
            "appointmentDate": target_date_1,
            "doctorId": "doc_car_1",
            "doctorName": "Dr. Vikram Sethi",
            "manualSlotOffset": 0,
            "createdAt": (datetime.now() - timedelta(hours=1.5)).isoformat()
        },
        {
            "id": f"app_{uuid.uuid4().hex[:8]}",
            "patientName": "Sunil Varma",
            "dob": "1988-11-20",
            "age": 38,
            "gender": "Male",
            "bloodGroup": "O+",
            "contact": "+91 9711234567",
            "speciality": "Cardiology",
            "selectedSymptoms": [
                {"id": "cd4", "name": "Heart racing or fluttering", "intensity": 3, "weight": 1.2, "days": 5},
                {"id": "c1", "name": "Fever", "intensity": 3, "weight": 1.0, "days": 5}
            ],
            "otherSymptom": "",
            "note": "Occasional palpitations during evening workouts",
            "durationDays": 5,
            "appointmentDate": target_date_1,
            "doctorId": "doc_car_1",
            "doctorName": "Dr. Vikram Sethi",
            "manualSlotOffset": 0,
            "createdAt": (datetime.now() - timedelta(minutes=30)).isoformat()
        },
        {
            "id": f"app_{uuid.uuid4().hex[:8]}",
            "patientName": "Aarav Sharma",
            "dob": "2023-01-15",
            "age": 3,
            "gender": "Male",
            "bloodGroup": "A+",
            "contact": "+91 9900112233",
            "speciality": "Pediatrics",
            "selectedSymptoms": [
                {"id": "pd6", "name": "Soft spot on baby's head bulging or sunken", "intensity": 5, "weight": 2.0, "days": 1},
                {"id": "pd1", "name": "Baby with high fever and fussiness", "intensity": 4, "weight": 1.5, "days": 1}
            ],
            "otherSymptom": "",
            "note": "Toddler has high fever and unusual lethargy",
            "durationDays": 1,
            "appointmentDate": target_date_1,
            "doctorId": "doc_ped_1",
            "doctorName": "Dr. Radhika Iyer",
            "manualSlotOffset": 0,
            "createdAt": (datetime.now() - timedelta(minutes=12)).isoformat()
        },
        {
            "id": f"app_{uuid.uuid4().hex[:8]}",
            "patientName": "Pooja Hegde",
            "dob": "1994-06-08",
            "age": 32,
            "gender": "Female",
            "bloodGroup": "AB+",
            "contact": "+91 9886043210",
            "speciality": "Neurology",
            "selectedSymptoms": [
                {"id": "nl1", "name": "Worst sudden headache of your life", "intensity": 5, "weight": 2.0, "days": 1},
                {"id": "nl4", "name": "Trouble speaking clearly", "intensity": 5, "weight": 2.0, "days": 1}
            ],
            "otherSymptom": "Stiffness in neck",
            "note": "Sudden onset thunderclap headache with slurred speech",
            "durationDays": 1,
            "appointmentDate": target_date_1,
            "doctorId": "doc_neu_1",
            "doctorName": "Dr. Anand Kulkarni",
            "manualSlotOffset": 0,
            "createdAt": (datetime.now() - timedelta(minutes=48)).isoformat()
        },
        {
            "id": f"app_{uuid.uuid4().hex[:8]}",
            "patientName": "Deepak Patel",
            "dob": "1978-02-14",
            "age": 48,
            "gender": "Male",
            "bloodGroup": "O-",
            "contact": "+91 9448098765",
            "speciality": "General Medicine",
            "selectedSymptoms": [
                {"id": "c1", "name": "Fever", "intensity": 3, "weight": 1.0, "days": 4},
                {"id": "c4", "name": "Body Aches", "intensity": 2, "weight": 1.0, "days": 4}
            ],
            "otherSymptom": "",
            "note": "Routine seasonal viral symptoms",
            "durationDays": 4,
            "appointmentDate": target_date_1,
            "doctorId": "doc_gen_1",
            "doctorName": "Dr. Rajesh Sharma",
            "manualSlotOffset": 0,
            "createdAt": datetime.now().isoformat()
        }
    ]
    
    for p in sample_patients:
        res = evaluate_patient_severity(p["selectedSymptoms"])
        p["priorityScore"] = res["severityScore"]
        p["riskLevel"] = res["riskLevel"]
        
    return {
        "doctors": doctors,
        "appointments": sample_patients,
        "meta": {
            "hospitalName": "Kangeyam Multi Speciality Hospital",
            "lastUpdated": datetime.now().isoformat()
        }
    }


def load_db():
    if not os.path.exists(DATA_FILE):
        data = generate_initial_data()
        save_db(data)
        return data
    try:
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        data = generate_initial_data()
        save_db(data)
        return data


def save_db(data):
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2)


def allocate_doctor_for_booking(speciality, app_date, db):
    doctors = [d for d in db.get("doctors", []) if d["speciality"] == speciality and d.get("status") == "Available"]
    if not doctors:
        return None
    
    apps_on_date = [a for a in db.get("appointments", []) if a.get("appointmentDate") == app_date and not a.get("isCancelled")]
    doctor_counts = {d["id"]: 0 for d in doctors}
    for a in apps_on_date:
        d_id = a.get("doctorId")
        if d_id in doctor_counts:
            doctor_counts[d_id] += 1
            
    eligible = [d for d in doctors if doctor_counts[d["id"]] < 20]
    if not eligible:
        return None
    
    eligible.sort(key=lambda d: (doctor_counts[d["id"]], d["id"]))
    return eligible[0]


# --- API Routes ---

@app.route('/')
def index():
    return send_from_directory('static', 'index.html')


# --- Admin Authentication Endpoint ---
@app.route('/api/admin/login', methods=['POST'])
def admin_login():
    data = request.json or {}
    username = data.get("username", "").strip()
    password = data.get("password", "").strip()
    
    if username == "KMHadmin" and password == "password":
        return jsonify({"success": True, "token": "kmh_admin_authenticated", "message": "Admin login successful"})
    return jsonify({"success": False, "error": "Invalid username or password. Please use authorized credentials."}), 401


@app.route('/api/doctors', methods=['GET'])
def get_doctors():
    db = load_db()
    speciality = request.args.get('speciality')
    doctors = db.get("doctors", [])
    if speciality:
        doctors = [d for d in doctors if d.get("speciality") == speciality]
    return jsonify(doctors)


@app.route('/api/doctors', methods=['POST'])
def add_doctor():
    db = load_db()
    data = request.json or {}
    new_doc = {
        "id": f"doc_{uuid.uuid4().hex[:6]}",
        "name": data.get("name", "Dr. Unknown"),
        "speciality": data.get("speciality", "General Medicine"),
        "designation": data.get("designation", "Consultant"),
        "qualifications": data.get("qualifications", "MBBS, MD"),
        "experience": data.get("experience", "5 Years Exp."),
        "experienceYears": int(data.get("experienceYears", 5)),
        "opdRoom": data.get("opdRoom", "OPD-100"),
        "status": data.get("status", "Available"),
        "maxDailyCapacity": 20
    }
    db["doctors"].append(new_doc)
    save_db(db)
    return jsonify(new_doc), 201


@app.route('/api/doctors/<doc_id>', methods=['PUT'])
def update_doctor(doc_id):
    db = load_db()
    data = request.json or {}
    for d in db.get("doctors", []):
        if d["id"] == doc_id:
            d.update(data)
            save_db(db)
            return jsonify(d)
    return jsonify({"error": "Doctor not found"}), 404


@app.route('/api/doctors/<doc_id>', methods=['DELETE'])
def delete_doctor(doc_id):
    db = load_db()
    doctors = db.get("doctors", [])
    doc = next((d for d in doctors if d["id"] == doc_id), None)
    if not doc:
        return jsonify({"error": "Doctor not found"}), 404
    
    spec = doc.get("speciality")
    other_docs = [d for d in doctors if d["id"] != doc_id and d["speciality"] == spec and d.get("status") == "Available"]
    db["doctors"] = [d for d in doctors if d["id"] != doc_id]
    
    for a in db.get("appointments", []):
        if a.get("doctorId") == doc_id and not a.get("isCancelled"):
            if other_docs:
                target_doc = other_docs[0]
                a["doctorId"] = target_doc["id"]
                a["doctorName"] = target_doc["name"]
            else:
                a["doctorId"] = None
                a["doctorName"] = "Unassigned (Specialist Needed)"
                
    save_db(db)
    return jsonify({"message": f"Doctor {doc['name']} removed successfully"})


@app.route('/api/appointments', methods=['GET'])
def get_appointments():
    db = load_db()
    apps = [a for a in db.get("appointments", []) if not a.get("isCancelled")]
    
    # Recalculate priority scores dynamically using new severity engine
    for a in apps:
        symptoms = a.get("selectedSymptoms", [])
        dur = a.get("durationDays", 1)
        # Ensure days is attached to each symptom
        for s in symptoms:
            if isinstance(s, dict) and "days" not in s:
                s["days"] = dur
        res = evaluate_patient_severity(symptoms)
        a["priorityScore"] = res["severityScore"]
        a["riskLevel"] = res["riskLevel"]
            
    # Apply filters
    app_date = request.args.get('date')
    doc_id = request.args.get('doctorId')
    spec = request.args.get('speciality')
    
    if app_date:
        apps = [a for a in apps if a.get("appointmentDate") == app_date]
    if doc_id:
        apps = [a for a in apps if a.get("doctorId") == doc_id]
    if spec:
        apps = [a for a in apps if a.get("speciality") == spec]
        
    # Order by priority score descending, with manualSlotOffset adjustment, then created timestamp
    apps.sort(key=lambda a: (-(float(a.get("priorityScore", 0)) - float(a.get("manualSlotOffset", 0) * 10)), a.get("createdAt", "")))
    
    for idx, a in enumerate(apps):
        a["priorityRank"] = idx + 1
        a["slotNumber"] = idx + 1
        a["slotTime"] = get_slot_timing(idx % 20)
            
    return jsonify(apps)


@app.route('/api/appointments', methods=['POST'])
def book_appointment():
    db = load_db()
    data = request.json or {}
    
    symptoms = data.get("selectedSymptoms", [])
    if not symptoms or len(symptoms) == 0:
        return jsonify({"error": "Please select at least one symptom to proceed."}), 400
        
    duration_days = int(data.get("durationDays", 1))
    
    # Ensure days are mapped on each symptom
    for s in symptoms:
        if isinstance(s, dict):
            s["days"] = duration_days
            
    # Calculate Severity Score using new engine
    eval_res = evaluate_patient_severity(symptoms)
    priority_score = eval_res["severityScore"]
    risk_level = eval_res["riskLevel"]
    
    speciality = data.get("speciality", "General Medicine")
    app_date = data.get("appointmentDate")
    
    assigned_doctor = allocate_doctor_for_booking(speciality, app_date, db)
    if not assigned_doctor:
        return jsonify({"error": f"No available doctor slots found for {speciality} on {app_date}. All 20 slots are fully booked."}), 400
        
    # Calculate age from DOB
    dob = data.get("dob")
    age = data.get("age")
    if age is None and dob:
        try:
            birth_date = datetime.strptime(dob, "%Y-%m-%d").date()
            today = date.today()
            age = today.year - birth_date.year - ((today.month, today.day) < (birth_date.month, birth_date.day))
        except Exception:
            age = 30
    age = int(age) if age is not None else 30

    app_id = f"kmh_{uuid.uuid4().hex[:8]}"
    appointment = {
        "id": app_id,
        "patientName": data.get("patientName", "Patient"),
        "dob": dob or "1990-01-01",
        "age": age,
        "gender": data.get("gender", "Male"),
        "bloodGroup": data.get("bloodGroup", "O+"),
        "contact": data.get("contact", "+91 9999999999"),
        "speciality": speciality,
        "selectedSymptoms": symptoms,
        "otherSymptom": data.get("otherSymptom", ""),
        "note": data.get("note", ""),
        "durationDays": duration_days,
        "appointmentDate": app_date,
        "doctorId": assigned_doctor["id"],
        "doctorName": assigned_doctor["name"],
        "doctorDetails": {
            "designation": assigned_doctor["designation"],
            "qualifications": assigned_doctor["qualifications"],
            "experience": assigned_doctor["experience"],
            "opdRoom": assigned_doctor["opdRoom"]
        },
        "priorityScore": priority_score,
        "riskLevel": risk_level,
        "manualSlotOffset": 0,
        "isCancelled": False,
        "createdAt": datetime.now().isoformat()
    }
    
    db["appointments"].append(appointment)
    save_db(db)
    
    return jsonify(appointment), 201


@app.route('/api/appointments/<app_id>', methods=['PUT'])
def update_appointment(app_id):
    db = load_db()
    data = request.json or {}
    for a in db.get("appointments", []):
        if a["id"] == app_id:
            a.update(data)
            if "selectedSymptoms" in data or "durationDays" in data:
                symptoms = a.get("selectedSymptoms", [])
                dur = a.get("durationDays", 1)
                for s in symptoms:
                    if isinstance(s, dict):
                        s["days"] = dur
                res = evaluate_patient_severity(symptoms)
                a["priorityScore"] = res["severityScore"]
                a["riskLevel"] = res["riskLevel"]
            save_db(db)
            return jsonify(a)
    return jsonify({"error": "Appointment not found"}), 404


# --- Late Button Endpoint: Rearranges / Swaps Patient with Next Adjacent Slot ---
@app.route('/api/appointments/<app_id>/mark-late', methods=['POST'])
def mark_patient_late(app_id):
    """Pushes a patient down by 1 slot position to accommodate arrival delay."""
    db = load_db()
    target_app = next((a for a in db.get("appointments", []) if a["id"] == app_id and not a.get("isCancelled")), None)
    if not target_app:
        return jsonify({"error": "Appointment not found"}), 404
        
    current_offset = target_app.get("manualSlotOffset", 0)
    target_app["manualSlotOffset"] = current_offset + 1
    target_app["isLateRearranged"] = True
    save_db(db)
    return jsonify({
        "message": f"Patient {target_app['patientName']} marked as Late. Appointment slot postponed to next adjacent slot.",
        "appointment": target_app
    })


# --- Appointment Cancellation Endpoints ---
@app.route('/api/appointments/<app_id>/cancel', methods=['POST'])
@app.route('/api/appointments/<app_id>', methods=['DELETE'])
def cancel_appointment(app_id):
    db = load_db()
    for a in db.get("appointments", []):
        if a["id"] == app_id:
            a["isCancelled"] = True
            save_db(db)
            return jsonify({"message": f"Appointment {app_id} cancelled successfully", "appointment": a})
    return jsonify({"error": "Appointment not found"}), 404


@app.route('/api/reset-data', methods=['POST'])
def reset_data():
    data = generate_initial_data()
    save_db(data)
    return jsonify({"message": "Hospital database reset to initial demo state successfully!"})


@app.route('/api/stats', methods=['GET'])
def get_stats():
    db = load_db()
    doctors = db.get("doctors", [])
    apps = [a for a in db.get("appointments", []) if not a.get("isCancelled")]
    
    total_appointments = len(apps)
    active_doctors = len([d for d in doctors if d.get("status") == "Available"])
    critical_cases = len([a for a in apps if float(a.get("priorityScore", 0)) >= 30 or any(s.get("intensity", 0) >= 5 for s in a.get("selectedSymptoms", []))])
    
    return jsonify({
        "totalAppointments": total_appointments,
        "activeDoctors": active_doctors,
        "totalDoctors": len(doctors),
        "criticalCases": critical_cases
    })


if __name__ == '__main__':
    load_db()
    print("Kangeyam Multi Speciality Hospital System running on http://127.0.0.1:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
