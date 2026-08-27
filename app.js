/**
 * Kangeyam Multi Speciality Hospital - Client Application Controller
 */

// Application Booking State
const bookingState = {
  patientName: "",
  dob: "1996-05-15",
  age: 30,
  gender: "Male",
  bloodGroup: "O+",
  contact: "",
  speciality: "General Medicine",
  selectedSymptoms: [],
  otherSymptom: "",
  note: "",
  durationDays: 1,
  appointmentDate: "",
  allottedDoctor: null,
  confirmedAppointment: null
};

// Current Page Navigation
let currentView = "landing";

// Initialize on DOM Loaded
document.addEventListener("DOMContentLoaded", () => {
  initClock();
  initDateDefaults();
  onSpecialityChanged();
});

// Real-Time Live Clock Updater (Day, Date, Time)
function initClock() {
  const clockElement = document.getElementById("liveClockDisplay");
  function update() {
    const now = new Date();
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    const dateStr = now.toLocaleDateString('en-US', options);
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    if (clockElement) {
      clockElement.innerText = `${dateStr} • ${timeStr}`;
    }
  }
  update();
  setInterval(update, 1000);
}

// Page Navigation Controller
function navigateTo(viewName) {
  currentView = viewName;

  const views = [
    "page-landing",
    "page-patient-step1",
    "page-patient-step2",
    "page-patient-step3",
    "page-patient-step4",
    "admin-container"
  ];
  
  views.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });

  // Admin routing requires authentication
  if (viewName.startsWith("admin")) {
    const isAuthenticated = sessionStorage.getItem("kmh_admin_auth") === "true";
    if (!isAuthenticated) {
      openLoginModal();
      return;
    }
    document.getElementById("admin-container").classList.remove("hidden");
    if (viewName === "admin-overview") switchAdminTab("overview");
    else if (viewName === "admin-patients") switchAdminTab("patient");
    else if (viewName === "admin-doctors") switchAdminTab("doctor");
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const targetId = `page-${viewName}`;
  const targetEl = document.getElementById(targetId);
  if (targetEl) {
    targetEl.classList.remove("hidden");
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Age Calculation from DOB
function calculateAgeFromDob() {
  const dobInput = document.getElementById("patientDob");
  const ageBadge = document.getElementById("calculatedAgeBadge");
  if (!dobInput || !dobInput.value) return;

  const dob = new Date(dobInput.value);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  age = Math.max(0, age);
  bookingState.age = age;
  bookingState.dob = dobInput.value;
  if (ageBadge) {
    ageBadge.innerText = `Age: ${age} yrs`;
  }
}

// When Speciality is changed on Page 2
function onSpecialityChanged() {
  const specSelect = document.getElementById("patientSpeciality");
  if (specSelect) {
    bookingState.speciality = specSelect.value;
  }
  bookingState.selectedSymptoms = [];
  renderSymptomSelectionPage();
}

// Render Symptoms on Page 3 (Clean list, NO severity numbers or scores shown)
function renderSymptomSelectionPage() {
  const badge = document.getElementById("selectedSpecBadge");
  if (badge) {
    badge.innerText = `Speciality: ${bookingState.speciality}`;
  }

  const specHeading = document.getElementById("specSymptomsHeading");
  if (specHeading) {
    specHeading.innerText = `${bookingState.speciality} Symptoms (Specialized Indicators)`;
  }

  // 1. Render 4 Common Symptoms
  const commonContainer = document.getElementById("commonSymptomsList");
  if (commonContainer) {
    commonContainer.innerHTML = COMMON_SYMPTOMS.map(s => renderSymptomCard(s)).join("");
  }

  // 2. Render 16 Speciality Symptoms
  const specContainer = document.getElementById("specialitySymptomsList");
  const symptoms = SPECIALITY_SYMPTOMS[bookingState.speciality] || [];
  if (specContainer) {
    specContainer.innerHTML = symptoms.map(s => renderSymptomCard(s)).join("");
  }
}

// Symptom Card HTML (Clean & friendly, no numeric scores shown to user)
function renderSymptomCard(symptom) {
  const isSelected = bookingState.selectedSymptoms.some(s => s.id === symptom.id);

  return `
    <div onclick="toggleSymptom('${symptom.id}', '${symptom.name.replace(/'/g, "\\'")}', ${symptom.intensity}, ${symptom.weight})"
         id="symptom-card-${symptom.id}"
         class="symptom-card ${isSelected ? 'selected' : ''} bg-white p-3.5 rounded-2xl border-2 ${isSelected ? 'border-emerald-600' : 'border-slate-200'} flex items-center justify-between gap-3">
      <div class="flex items-center space-x-3">
        <div class="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400'}">
          <i class="fa-solid ${isSelected ? 'fa-check' : 'fa-plus'}"></i>
        </div>
        <span class="text-sm font-semibold text-slate-800">${symptom.name}</span>
      </div>
      <span class="text-xs font-medium text-slate-400">
        ${isSelected ? '<span class="text-emerald-700 font-bold">Selected</span>' : 'Click to add'}
      </span>
    </div>
  `;
}

// Toggle Symptom Selection
function toggleSymptom(id, name, intensity, weight) {
  const index = bookingState.selectedSymptoms.findIndex(s => s.id === id);
  if (index >= 0) {
    bookingState.selectedSymptoms.splice(index, 1);
  } else {
    bookingState.selectedSymptoms.push({ id, name, intensity, weight });
  }
  renderSymptomSelectionPage();
}

// Handle Patient Details Form Submission (Page 2 -> Page 3)
function handlePatientDetailsSubmit(event) {
  event.preventDefault();
  
  bookingState.patientName = document.getElementById("patientName").value.trim();
  bookingState.dob = document.getElementById("patientDob").value;
  bookingState.gender = document.getElementById("patientGender").value;
  bookingState.bloodGroup = document.getElementById("patientBloodGroup").value;
  bookingState.contact = "+91 " + document.getElementById("patientContact").value.trim();
  bookingState.speciality = document.getElementById("patientSpeciality").value;

  calculateAgeFromDob();
  renderSymptomSelectionPage();
  navigateTo("patient-step2");
}

// Handle Symptoms Continue Button (Page 3 -> Page 4) with Compulsory Validation
function handleSymptomsContinue() {
  if (bookingState.selectedSymptoms.length === 0) {
    alert("⚠️ Please select at least one symptom to proceed with appointment scheduling.");
    return;
  }

  bookingState.otherSymptom = (document.getElementById("otherSymptomInput")?.value || "").trim();
  bookingState.note = (document.getElementById("patientNote")?.value || "").trim();
  bookingState.durationDays = parseInt(document.getElementById("durationDaysInput")?.value || "1");

  setupSchedulePage();
  navigateTo("patient-step3");
}

// Setup Page 4 Schedule with ONLY 2nd & 3rd Day from today
function setupSchedulePage() {
  const container = document.getElementById("dateRadioContainer");
  if (!container) return;

  const today = new Date();
  const day2 = new Date(today);
  day2.setDate(today.getDate() + 2);
  const day3 = new Date(today);
  day3.setDate(today.getDate() + 3);

  const formatDateVal = (d) => d.toISOString().split('T')[0];
  const formatDisplay = (d) => {
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
  };

  const val2 = formatDateVal(day2);
  const val3 = formatDateVal(day3);

  bookingState.appointmentDate = val2;

  container.innerHTML = `
    <label class="cursor-pointer">
      <input type="radio" name="appointmentDate" value="${val2}" checked onchange="bookingState.appointmentDate='${val2}'" class="peer sr-only">
      <div class="p-5 rounded-2xl border-2 border-slate-200 peer-checked:border-emerald-600 peer-checked:bg-emerald-50/50 bg-white transition hover:border-slate-300">
        <div class="flex items-center justify-between mb-1">
          <span class="text-xs font-bold text-emerald-800 uppercase tracking-wider bg-emerald-100 px-2 py-0.5 rounded-md">2nd Day Slot</span>
          <i class="fa-solid fa-circle-check text-emerald-600 opacity-0 peer-checked:opacity-100"></i>
        </div>
        <h4 class="font-extrabold text-slate-900 text-base">${formatDisplay(day2)}</h4>
        <p class="text-xs text-slate-500 mt-1">Outpatient Consultation Hours (09:00 AM – 04:00 PM)</p>
      </div>
    </label>

    <label class="cursor-pointer">
      <input type="radio" name="appointmentDate" value="${val3}" onchange="bookingState.appointmentDate='${val3}'" class="peer sr-only">
      <div class="p-5 rounded-2xl border-2 border-slate-200 peer-checked:border-emerald-600 peer-checked:bg-emerald-50/50 bg-white transition hover:border-slate-300">
        <div class="flex items-center justify-between mb-1">
          <span class="text-xs font-bold text-teal-800 uppercase tracking-wider bg-teal-100 px-2 py-0.5 rounded-md">3rd Day Slot</span>
          <i class="fa-solid fa-circle-check text-emerald-600 opacity-0 peer-checked:opacity-100"></i>
        </div>
        <h4 class="font-extrabold text-slate-900 text-base">${formatDisplay(day3)}</h4>
        <p class="text-xs text-slate-500 mt-1">Outpatient Consultation Hours (09:00 AM – 04:00 PM)</p>
      </div>
    </label>
  `;

  document.getElementById("summaryPatientName").innerText = bookingState.patientName || "Patient";
  document.getElementById("summaryAgeGender").innerText = `${bookingState.age} yrs • ${bookingState.gender} (${bookingState.bloodGroup})`;
  document.getElementById("summarySpeciality").innerText = bookingState.speciality;
  document.getElementById("summarySymptomCount").innerText = `${bookingState.selectedSymptoms.length} Selected (Duration: ${bookingState.durationDays}d)`;
}

// Submit Final Booking to Backend API & Save to LocalStorage
async function submitFinalBooking() {
  const btn = document.getElementById("finalBookAppointmentBtn");
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> <span>Assigning Specialist & Registering Slot...</span>`;
  }

  // Attach durationDays to each symptom
  const symptomsPayload = bookingState.selectedSymptoms.map(s => ({
    ...s,
    days: bookingState.durationDays
  }));

  const payload = {
    patientName: bookingState.patientName,
    dob: bookingState.dob,
    age: bookingState.age,
    gender: bookingState.gender,
    bloodGroup: bookingState.bloodGroup,
    contact: bookingState.contact,
    speciality: bookingState.speciality,
    selectedSymptoms: symptomsPayload,
    otherSymptom: bookingState.otherSymptom,
    note: bookingState.note,
    durationDays: bookingState.durationDays,
    appointmentDate: bookingState.appointmentDate
  };

  try {
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok) {
      alert("Notice: " + (data.error || "Failed to book appointment."));
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<i class="fa-solid fa-calendar-check"></i> <span>Book Appointment</span>`;
      }
      return;
    }

    bookingState.confirmedAppointment = data;
    
    // Store in Local Device Storage
    saveAppointmentToLocalStorage(data);
    
    renderConfirmationPage(data);
    navigateTo("patient-step4");
  } catch (err) {
    console.error("Booking error:", err);
    alert("Network error while connecting to hospital booking engine.");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<i class="fa-solid fa-calendar-check"></i> <span>Book Appointment</span>`;
    }
  }
}

// Render Confirmation (Page 5) (No priority scores shown!)
function renderConfirmationPage(app) {
  document.getElementById("confDoctorName").innerText = app.doctorName || "Assigned Specialist";
  document.getElementById("confDoctorDesignation").innerText = app.doctorDetails?.designation || `${app.speciality} Specialist`;
  document.getElementById("confDoctorStudies").innerText = app.doctorDetails?.qualifications || "MBBS, MD";
  document.getElementById("confDoctorExp").innerText = app.doctorDetails?.experience || "10+ Years Exp.";
  document.getElementById("confOpdRoom").innerText = app.doctorDetails?.opdRoom || "OPD-101";

  document.getElementById("confAppId").innerText = app.id.toUpperCase();
  document.getElementById("confAppDate").innerText = new Date(app.appointmentDate).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
  });
  document.getElementById("confSpeciality").innerText = app.speciality;

  document.getElementById("confPatientName").innerText = app.patientName;
  document.getElementById("confPatientAgeGender").innerText = `${app.age} yrs • ${app.gender}`;
  document.getElementById("confPatientBlood").innerText = app.bloodGroup;
  document.getElementById("confPatientContact").innerText = app.contact;
}

// Cancel Current Active Appointment from Confirmation View
async function cancelCurrentAppointment() {
  if (!bookingState.confirmedAppointment) return;
  const appId = bookingState.confirmedAppointment.id;
  if (!confirm("Are you sure you want to cancel this booked appointment?")) return;

  try {
    const res = await fetch(`/api/appointments/${appId}/cancel`, { method: "POST" });
    if (res.ok) {
      removeAppointmentFromLocalStorage(appId);
      alert("Your appointment has been cancelled successfully.");
      navigateTo("landing");
    }
  } catch (err) {
    console.error("Cancellation error:", err);
  }
}

// ==================== LOCAL DEVICE STORAGE MANAGEMENT ====================

function saveAppointmentToLocalStorage(app) {
  try {
    const existing = JSON.parse(localStorage.getItem("kmh_booked_appointments") || "[]");
    existing.unshift(app);
    localStorage.setItem("kmh_booked_appointments", JSON.stringify(existing));
  } catch (e) {
    console.warn("LocalStorage save error:", e);
  }
}

function removeAppointmentFromLocalStorage(appId) {
  try {
    let existing = JSON.parse(localStorage.getItem("kmh_booked_appointments") || "[]");
    existing = existing.filter(a => a.id !== appId);
    localStorage.setItem("kmh_booked_appointments", JSON.stringify(existing));
  } catch (e) {
    console.warn("LocalStorage remove error:", e);
  }
}

function openMyAppointmentsModal() {
  const container = document.getElementById("myAppointmentsList");
  if (!container) return;

  let list = [];
  try {
    list = JSON.parse(localStorage.getItem("kmh_booked_appointments") || "[]");
  } catch (e) {
    list = [];
  }

  if (list.length === 0) {
    container.innerHTML = `
      <div class="text-center py-8 text-slate-400 space-y-2">
        <i class="fa-solid fa-calendar-xmark text-4xl text-slate-300"></i>
        <p class="text-sm font-medium">No saved appointments found on this device.</p>
      </div>
    `;
  } else {
    container.innerHTML = list.map(app => `
      <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-1">
          <div class="flex items-center space-x-2">
            <span class="font-mono font-bold text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">${app.id.toUpperCase()}</span>
            <span class="font-bold text-slate-900 text-sm">${app.patientName}</span>
          </div>
          <p class="text-xs text-slate-600">
            <span class="font-semibold text-emerald-800">${app.speciality}</span> with <span class="font-bold">${app.doctorName}</span>
          </p>
          <p class="text-xs text-slate-400">Date: ${app.appointmentDate}</p>
        </div>
        <div>
          <button onclick="cancelStoredAppointment('${app.id}')" class="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl border border-rose-200 transition">
            Cancel Appointment
          </button>
        </div>
      </div>
    `).join("");
  }

  openModal("myAppointmentsModal");
}

async function cancelStoredAppointment(appId) {
  if (!confirm("Are you sure you want to cancel this appointment?")) return;
  try {
    const res = await fetch(`/api/appointments/${appId}/cancel`, { method: "POST" });
    if (res.ok) {
      removeAppointmentFromLocalStorage(appId);
      openMyAppointmentsModal(); // re-render
      alert("Appointment cancelled successfully.");
    }
  } catch (err) {
    console.error("Cancellation error:", err);
  }
}

// ==================== ADMIN LOGIN SYSTEM (KMHadmin / password) ====================

function openLoginModal() {
  document.getElementById("adminLoginError")?.classList.add("hidden");
  openModal("loginModal");
}

async function handleAdminLogin(event) {
  event.preventDefault();
  const username = document.getElementById("adminUsernameInput")?.value.trim();
  const password = document.getElementById("adminPasswordInput")?.value.trim();
  const errorBox = document.getElementById("adminLoginError");

  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    if (res.ok && data.success) {
      sessionStorage.setItem("kmh_admin_auth", "true");
      closeModal("loginModal");
      document.getElementById("navLoginLabel").innerText = "Admin (Active)";
      navigateTo("admin-overview");
    } else {
      if (errorBox) {
        errorBox.innerText = data.error || "Invalid username or password.";
        errorBox.classList.remove("hidden");
      }
    }
  } catch (err) {
    console.error("Login error:", err);
  }
}

function adminLogout() {
  sessionStorage.removeItem("kmh_admin_auth");
  document.getElementById("navLoginLabel").innerText = "Sign In";
  navigateTo("landing");
}

// Initialize default date
function initDateDefaults() {
  const dobInput = document.getElementById("patientDob");
  if (dobInput) {
    dobInput.value = "1996-05-15";
    calculateAgeFromDob();
  }
}

// Modal Helpers
function openModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.remove("hidden");
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.add("hidden");
}
