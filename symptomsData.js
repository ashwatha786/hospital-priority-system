// Comprehensive Symptoms Database for Kangeyam Multi Speciality Hospital
// Clinical Intensity Range: 1 to 5, Weights: 1.0 to 2.0

const COMMON_SYMPTOMS = [
  { id: "c1", name: "Fever", intensity: 3, weight: 1.0 },
  { id: "c2", name: "Feeling Very Tired / Weak", intensity: 2, weight: 1.0 },
  { id: "c3", name: "Unexplained Weight Loss", intensity: 3, weight: 1.2 },
  { id: "c4", name: "Body Aches", intensity: 2, weight: 1.0 }
];

const SPECIALITY_SYMPTOMS = {
  "General Medicine": [
    { id: "gm1", name: "Mild fever with chills", intensity: 3, weight: 1.0 },
    { id: "gm2", name: "Night sweats", intensity: 3, weight: 1.0 },
    { id: "gm3", name: "General feeling of being unwell", intensity: 2, weight: 1.0 },
    { id: "gm4", name: "Quick weight loss", intensity: 3, weight: 1.2 },
    { id: "gm5", name: "Body and muscle aches", intensity: 2, weight: 1.0 },
    { id: "gm6", name: "Swollen neck or groin glands", intensity: 3, weight: 1.0 },
    { id: "gm7", name: "Cough with mucus", intensity: 3, weight: 1.0 },
    { id: "gm8", name: "Frequent stomach pain", intensity: 3, weight: 1.2 },
    { id: "gm9", name: "Yellow skin or eyes (Jaundice)", intensity: 4, weight: 1.5 },
    { id: "gm10", name: "Constant extreme thirst", intensity: 3, weight: 1.0 },
    { id: "gm11", name: "Urinating much more than usual", intensity: 3, weight: 1.0 },
    { id: "gm12", name: "Loss of desire to eat", intensity: 2, weight: 1.0 },
    { id: "gm13", name: "Body itching without a rash", intensity: 2, weight: 1.0 },
    { id: "gm14", name: "Swallowing/leg swelling", intensity: 3, weight: 1.2 },
    { id: "gm15", name: "Feeling unusually cold all the time", intensity: 2, weight: 1.0 },
    { id: "gm16", name: "Waking up gasping for air", intensity: 4, weight: 1.8 }
  ],
  "Cardiology": [
    { id: "cd1", name: "Chest pain", intensity: 5, weight: 2.0 },
    { id: "cd2", name: "Pain spreading to left arm or jaw", intensity: 5, weight: 2.0 },
    { id: "cd3", name: "Shortness of breath with light walking", intensity: 4, weight: 1.6 },
    { id: "cd4", name: "Heart racing or fluttering", intensity: 3, weight: 1.2 },
    { id: "cd5", name: "Swelling in feet and ankles", intensity: 3, weight: 1.2 },
    { id: "cd6", name: "Can't breathe while lying flat", intensity: 4, weight: 1.6 },
    { id: "cd7", name: "Sudden waking up gasping for air", intensity: 4, weight: 1.6 },
    { id: "cd8", name: "Fainting or blacking out", intensity: 4, weight: 1.8 },
    { id: "cd9", name: "Irregular heartbeat", intensity: 4, weight: 1.5 },
    { id: "cd10", name: "Blue skin or lips", intensity: 5, weight: 2.0 },
    { id: "cd11", name: "Rapid heart fluttering", intensity: 3, weight: 1.2 },
    { id: "cd12", name: "Extreme tiredness after minor effort", intensity: 3, weight: 1.0 },
    { id: "cd13", name: "Cold sweat with chest tightness", intensity: 5, weight: 2.0 },
    { id: "cd14", name: "Sudden severe dizziness", intensity: 4, weight: 1.5 },
    { id: "cd15", name: "Headache from very high blood pressure", intensity: 4, weight: 1.5 },
    { id: "cd16", name: "Tight feeling in middle of chest", intensity: 5, weight: 2.0 }
  ],
  "Neurology": [
    { id: "nl1", name: "Worst sudden headache of your life", intensity: 5, weight: 2.0 },
    { id: "nl2", name: "Weakness on one side of body", intensity: 5, weight: 2.0 },
    { id: "nl3", name: "Face drooping on one side", intensity: 5, weight: 2.0 },
    { id: "nl4", name: "Trouble speaking clearly", intensity: 5, weight: 2.0 },
    { id: "nl5", name: "Trouble understanding words", intensity: 5, weight: 2.0 },
    { id: "nl6", name: "Loss of balance or falling", intensity: 4, weight: 1.6 },
    { id: "nl7", name: "Shaking hands (Tremors)", intensity: 3, weight: 1.2 },
    { id: "nl8", name: "Fits or seizures", intensity: 5, weight: 2.0 },
    { id: "nl9", name: "Sudden severe memory loss", intensity: 4, weight: 1.5 },
    { id: "nl10", name: "Pins and needles feeling", intensity: 3, weight: 1.0 },
    { id: "nl11", name: "Numbness in hands or feet", intensity: 3, weight: 1.0 },
    { id: "nl12", name: "Uncontrolled muscle spasms", intensity: 3, weight: 1.2 },
    { id: "nl13", name: "Sudden vision loss in one eye", intensity: 5, weight: 2.0 },
    { id: "nl14", name: "Room spinning (Vertigo)", intensity: 3, weight: 1.2 },
    { id: "nl15", name: "Sudden confusion", intensity: 4, weight: 1.6 },
    { id: "nl16", name: "Trouble swallowing", intensity: 4, weight: 1.5 }
  ],
  "Orthopedics": [
    { id: "or1", name: "Severe joint pain", intensity: 3, weight: 1.2 },
    { id: "or2", name: "Swollen and warm joint", intensity: 3, weight: 1.0 },
    { id: "or3", name: "Joint stiffness in the morning", intensity: 3, weight: 1.0 },
    { id: "or4", name: "Knee giving out or feeling weak", intensity: 3, weight: 1.2 },
    { id: "or5", name: "Bent or deformed joint", intensity: 4, weight: 1.6 },
    { id: "or6", name: "Can't move shoulder or hip normally", intensity: 3, weight: 1.0 },
    { id: "or7", name: "Joint popping or grinding sounds", intensity: 1, weight: 1.0 },
    { id: "or8", name: "Shooting pain down the leg (Sciatica)", intensity: 3, weight: 1.2 },
    { id: "or9", name: "Bone tender to touch", intensity: 3, weight: 1.2 },
    { id: "or10", name: "Pain when putting weight on leg", intensity: 4, weight: 1.5 },
    { id: "or11", name: "Joint getting locked in place", intensity: 3, weight: 1.0 },
    { id: "or12", name: "Constant lower back pain", intensity: 3, weight: 1.0 },
    { id: "or13", name: "Neck stiffness going into arms", intensity: 3, weight: 1.2 },
    { id: "or14", name: "Muscle cramps", intensity: 2, weight: 1.0 },
    { id: "or15", name: "Painful tendons", intensity: 3, weight: 1.0 },
    { id: "or16", name: "Hunched posture from back pain", intensity: 3, weight: 1.0 }
  ],
  "Pediatrics": [
    { id: "pd1", name: "Baby with high fever and fussiness", intensity: 4, weight: 1.5 },
    { id: "pd2", name: "Barking cough in children", intensity: 3, weight: 1.2 },
    { id: "pd3", name: "Baby crying non-stop for hours", intensity: 4, weight: 1.5 },
    { id: "pd4", name: "Child not growing or gaining weight", intensity: 4, weight: 1.5 },
    { id: "pd5", name: "Baby refusing to drink milk", intensity: 4, weight: 1.5 },
    { id: "pd6", name: "Soft spot on baby's head bulging or sunken", intensity: 5, weight: 2.0 },
    { id: "pd7", name: "Red rashes on body", intensity: 3, weight: 1.0 },
    { id: "pd8", name: "Repeated vomiting in babies", intensity: 4, weight: 1.5 },
    { id: "pd9", name: "Baby too sleepy, hard to wake up", intensity: 5, weight: 2.0 },
    { id: "pd10", name: "Fast breathing with chest pulling in", intensity: 5, weight: 2.0 },
    { id: "pd11", name: "Delay in talking or walking", intensity: 3, weight: 1.0 },
    { id: "pd12", name: "Older child wetting the bed", intensity: 1, weight: 1.0 },
    { id: "pd13", name: "Redness around belly button in newborns", intensity: 3, weight: 1.2 },
    { id: "pd14", name: "Severe baby stomach aches (Colic)", intensity: 3, weight: 1.0 },
    { id: "pd15", name: "Diarrhea in babies", intensity: 3, weight: 1.0 },
    { id: "pd16", name: "Baby constantly tugging ear", intensity: 3, weight: 1.0 }
  ],
  "Gynecology": [
    { id: "gy1", name: "Very painful periods", intensity: 3, weight: 1.0 },
    { id: "gy2", name: "Heavy period bleeding", intensity: 3, weight: 1.2 },
    { id: "gy3", name: "Irregular or missed periods", intensity: 2, weight: 1.0 },
    { id: "gy4", name: "Bleeding between periods", intensity: 3, weight: 1.0 },
    { id: "gy5", name: "Pain during intimacy", intensity: 3, weight: 1.0 },
    { id: "gy6", name: "Foul-smelling discharge", intensity: 3, weight: 1.0 },
    { id: "gy7", name: "Vaginal itching or burning", intensity: 2, weight: 1.0 },
    { id: "gy8", name: "Severe pelvic pain", intensity: 4, weight: 1.5 },
    { id: "gy9", name: "Bleeding after menopause", intensity: 4, weight: 1.6 },
    { id: "gy10", name: "Heavy feeling in lower belly", intensity: 3, weight: 1.0 },
    { id: "gy11", name: "Hot flashes during menopause", intensity: 2, weight: 1.0 },
    { id: "gy12", name: "Lumps in the breast", intensity: 4, weight: 1.5 },
    { id: "gy13", name: "Abnormal nipple fluid", intensity: 3, weight: 1.2 },
    { id: "gy14", name: "Severe mood swings during period", intensity: 3, weight: 1.0 },
    { id: "gy15", name: "Sores or blisters in private area", intensity: 3, weight: 1.0 },
    { id: "gy16", name: "Burning feeling during urination", intensity: 3, weight: 1.0 }
  ],
  "Ophthalmology": [
    { id: "op1", name: "Sudden visual darkness", intensity: 5, weight: 2.0 },
    { id: "op2", name: "Blurry vision in center", intensity: 4, weight: 1.5 },
    { id: "op3", name: "Seeing double", intensity: 4, weight: 1.5 },
    { id: "op4", name: "Flashing lights or floating spots in vision", intensity: 4, weight: 1.6 },
    { id: "op5", name: "Deep ache in the eye", intensity: 4, weight: 1.6 },
    { id: "op6", name: "Very red eye", intensity: 3, weight: 1.0 },
    { id: "op7", name: "Eye painful in bright light", intensity: 3, weight: 1.0 },
    { id: "op8", name: "Seeing rings around lights", intensity: 4, weight: 1.5 },
    { id: "op9", name: "Eyes constantly watering", intensity: 1, weight: 1.0 },
    { id: "op10", name: "Yellow or green eye sticky pus", intensity: 3, weight: 1.0 },
    { id: "op11", name: "Loss of side vision", intensity: 4, weight: 1.5 },
    { id: "op12", name: "Dry, gritty eyes", intensity: 1, weight: 1.0 },
    { id: "op13", name: "Drooping eyelid", intensity: 3, weight: 1.0 },
    { id: "op14", name: "Eyelid twitching", intensity: 1, weight: 1.0 },
    { id: "op15", name: "Can't see in dark room", intensity: 3, weight: 1.0 },
    { id: "op16", name: "Swollen eyelids", intensity: 3, weight: 1.0 }
  ],
  "ENT": [
    { id: "ent1", name: "Sharp ear pain", intensity: 3, weight: 1.0 },
    { id: "ent2", name: "Fluid or pus coming out of ear", intensity: 3, weight: 1.0 },
    { id: "ent3", name: "Ringing sounds in ears", intensity: 3, weight: 1.0 },
    { id: "ent4", name: "Sudden hearing loss", intensity: 4, weight: 1.5 },
    { id: "ent5", name: "Blocked nose for a long time", intensity: 1, weight: 1.0 },
    { id: "ent6", name: "Frequent nosebleeds", intensity: 3, weight: 1.0 },
    { id: "ent7", name: "Loss of smell or taste", intensity: 2, weight: 1.0 },
    { id: "ent8", name: "Sinus pain and pressure on face", intensity: 3, weight: 1.0 },
    { id: "ent9", name: "Severe pain while swallowing", intensity: 3, weight: 1.0 },
    { id: "ent10", name: "Rough or hoarse voice", intensity: 3, weight: 1.0 },
    { id: "ent11", name: "Feeling like food is stuck in throat", intensity: 2, weight: 1.0 },
    { id: "ent12", name: "Heavy snoring", intensity: 3, weight: 1.0 },
    { id: "ent13", name: "White patches on throat tonsils", intensity: 3, weight: 1.0 },
    { id: "ent14", name: "Pressure feeling inside ear", intensity: 2, weight: 1.0 },
    { id: "ent15", name: "Mucus dripping down back of throat", intensity: 1, weight: 1.0 },
    { id: "ent16", name: "Spinning feeling when moving head", intensity: 3, weight: 1.2 }
  ]
};

const SPECIALITY_NAMES = [
  "General Medicine",
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "Gynecology",
  "Ophthalmology",
  "ENT"
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { COMMON_SYMPTOMS, SPECIALITY_SYMPTOMS, SPECIALITY_NAMES };
}
