/**
 * Kangeyam Multi Speciality Hospital - Admin & Triage Controller
 */

let allAppointments = [];
let allDoctors = [];
let selectedDoctorId = null;

// Initialize Admin Dashboard on load
document.addEventListener("DOMContentLoaded", () => {
  fetchAndRenderStats();
  fetchAndRenderDoctors();
  fetchAndRenderPatients();
});

// Switch between Admin Sub-Tabs (Overview, Patient Details, Doctor Details)
function switchAdminTab(tabName) {
  const tabs = ["overview", "patient", "doctor"];
  tabs.forEach(t => {
    const viewEl = document.getElementById(`admin-view-${t}`);
    const tabBtn = document.getElementById(`adminTab${t.charAt(0).toUpperCase() + t.slice(1)}`);
    
    if (viewEl) {
      if (t === tabName) {
        viewEl.classList.remove("hidden");
      } else {
        viewEl.classList.add("hidden");
      }
    }

    if (tabBtn) {
      if (t === tabName) {
        tabBtn.className = "px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition bg-indigo-600 text-white shadow-sm";
      } else {
        tabBtn.className = "px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition bg-slate-100 text-slate-700 hover:bg-slate-200";
      }
    }
  });

  if (tabName === "overview") {
    fetchAndRenderStats();
    fetchAndRenderPatients();
  } else if (tabName === "patient") {
    fetchAndRenderPatients();
  } else if (tabName === "doctor") {
    fetchAndRenderDoctors();
  }
}

// Fetch and render Stats Cards
async function fetchAndRenderStats() {
  try {
    const res = await fetch("/api/stats");
    const stats = await res.json();
    
    document.getElementById("statTotalAppointments").innerText = stats.totalAppointments || 0;
    document.getElementById("statActiveDoctors").innerText = `${stats.activeDoctors} / ${stats.totalDoctors}`;
    document.getElementById("statEmergencyCases").innerText = stats.criticalCases || 0;
  } catch (err) {
    console.error("Stats fetch error:", err);
  }
}

// Fetch all Patients/Appointments
async function fetchAndRenderPatients() {
  try {
    const res = await fetch("/api/appointments");
    allAppointments = await res.json();
    applyPatientFilters();
    renderOverviewQueueTable();
    if (selectedDoctorId) {
      renderDoctorQueueAndMatrix();
    }
  } catch (err) {
    console.error("Appointments fetch error:", err);
  }
}

// Fetch all Doctors
async function fetchAndRenderDoctors() {
  try {
    const res = await fetch("/api/doctors");
    allDoctors = await res.json();
    populateDoctorSelectDropdowns();
  } catch (err) {
    console.error("Doctors fetch error:", err);
  }
}

// Populate Doctor Dropdowns in Admin Doctor Tab & Edit Modal
function populateDoctorSelectDropdowns() {
  const specSelect = document.getElementById("doctorSpecialitySelect");
  const docSelect = document.getElementById("doctorSelect");
  const editDocSelect = document.getElementById("editAppDoctor");

  const currentSpec = specSelect ? specSelect.value : "General Medicine";
  const filteredDocs = allDoctors.filter(d => d.speciality === currentSpec);

  if (docSelect) {
    docSelect.innerHTML = filteredDocs.map(d => `
      <option value="${d.id}">${d.name} (${d.designation})</option>
    `).join("");

    if (filteredDocs.length > 0) {
      if (!selectedDoctorId || !filteredDocs.some(d => d.id === selectedDoctorId)) {
        selectedDoctorId = filteredDocs[0].id;
      }
      docSelect.value = selectedDoctorId;
    }
  }

  if (editDocSelect) {
    editDocSelect.innerHTML = allDoctors.map(d => `
      <option value="${d.id}">${d.name} — ${d.speciality} (${d.status})</option>
    `).join("");
  }

  renderDoctorProfile();
  renderDoctorQueueAndMatrix();
}

function onDoctorSpecialityChanged() {
  const specSelect = document.getElementById("doctorSpecialitySelect");
  const filtered = allDoctors.filter(d => d.speciality === specSelect.value);
  if (filtered.length > 0) {
    selectedDoctorId = filtered[0].id;
  } else {
    selectedDoctorId = null;
  }
  populateDoctorSelectDropdowns();
}

function onDoctorSelected() {
  const docSelect = document.getElementById("doctorSelect");
  if (docSelect) {
    selectedDoctorId = docSelect.value;
  }
  renderDoctorProfile();
  renderDoctorQueueAndMatrix();
}

// Render Doctor Profile Card
function renderDoctorProfile() {
  const container = document.getElementById("doctorProfileCard");
  if (!container) return;

  const doctor = allDoctors.find(d => d.id === selectedDoctorId);
  if (!doctor) {
    container.innerHTML = `<p class="text-slate-500 text-sm">No doctor selected.</p>`;
    return;
  }

  const isAvail = doctor.status === "Available";

  container.innerHTML = `
    <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div class="flex items-center space-x-4">
        <div class="w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-2xl font-bold shadow-md">
          <i class="fa-solid fa-user-doctor"></i>
        </div>
        <div>
          <div class="flex items-center space-x-2">
            <h3 class="text-xl font-extrabold text-slate-900">${doctor.name}</h3>
            <span class="text-xs font-bold px-2.5 py-0.5 rounded-full ${isAvail ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
              ${doctor.status}
            </span>
          </div>
          <p class="text-sm font-semibold text-indigo-700">${doctor.designation} &bull; ${doctor.speciality}</p>
          <p class="text-xs text-slate-500 mt-1">${doctor.qualifications} &bull; <span class="font-bold text-slate-700">${doctor.experience}</span> &bull; <span class="text-indigo-600 font-bold">${doctor.opdRoom}</span></p>
        </div>
      </div>

      <div class="flex items-center space-x-2">
        <button onclick="toggleDoctorStatus('${doctor.id}')" class="px-4 py-2 text-xs font-bold rounded-xl transition ${isAvail ? 'bg-amber-100 text-amber-900 hover:bg-amber-200' : 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'}">
          <i class="fa-solid fa-power-off mr-1"></i> ${isAvail ? 'Mark Unavailable' : 'Mark Available'}
        </button>
        <button onclick="openEditDoctorModal('${doctor.id}')" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition">
          <i class="fa-regular fa-pen-to-square mr-1"></i> Edit Profile
        </button>
        <button onclick="deleteDoctor('${doctor.id}')" class="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl border border-rose-200 transition">
          <i class="fa-solid fa-trash mr-1"></i> Delete
        </button>
      </div>
    </div>
  `;
}

// Render Doctor's Priority Patient Queue & 5-Column 20-Slot Capacity Matrix
function renderDoctorQueueAndMatrix() {
  const queueTbody = document.getElementById("doctorQueueTableBody");
  const matrixContainer = document.getElementById("doctorMatrixGrid");
  const queueTitle = document.getElementById("selectedDoctorQueueTitle");

  const doctor = allDoctors.find(d => d.id === selectedDoctorId);
  const specSelect = document.getElementById("doctorSpecialitySelect");
  const currentSpec = specSelect ? specSelect.value : "General Medicine";

  // 1. Doctor Queue (No status column shown!)
  if (doctor && queueTbody) {
    if (queueTitle) {
      queueTitle.innerText = `Patients Allotted for ${doctor.name} (${doctor.speciality}) — Priority Sequence`;
    }

    const docApps = allAppointments.filter(a => a.doctorId === doctor.id && !a.isCancelled);
    docApps.sort((a, b) => {
      const scoreA = a.priorityScore - (a.manualSlotOffset || 0) * 10;
      const scoreB = b.priorityScore - (b.manualSlotOffset || 0) * 10;
      return scoreB - scoreA;
    });

    if (docApps.length === 0) {
      queueTbody.innerHTML = `<tr><td colspan="5" class="px-4 py-6 text-center text-slate-400 text-xs">No active appointments allotted for this doctor yet. (20 slots open)</td></tr>`;
    } else {
      queueTbody.innerHTML = docApps.map((app, idx) => {
        const slotTime = getSlotTiming(idx);
        const riskTier = app.riskLevel || getRiskTier(app.priorityScore);
        const riskClass = getRiskBadgeClass(riskTier);
        return `
          <tr class="hover:bg-slate-50 transition ${app.isLateRearranged ? 'bg-amber-50/50' : ''}">
            <td class="px-4 py-3 font-bold text-slate-500">Slot ${idx + 1}</td>
            <td class="px-4 py-3 font-mono font-bold text-indigo-600">${slotTime}</td>
            <td class="px-4 py-3 font-bold text-slate-900">${app.patientName} (${app.age}y/${app.gender[0]})</td>
            <td class="px-4 py-3"><span class="px-2.5 py-1 rounded-full text-xs font-bold ${riskClass}">${riskTier}</span></td>
            <td class="px-4 py-3 text-right space-x-2">
              <button onclick="viewPersonalDetails('${app.id}')" class="text-xs font-bold text-indigo-600 hover:text-indigo-800">Details</button>
              <button onclick="markPatientLate('${app.id}')" class="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold rounded-lg border border-amber-200 transition">Late</button>
              <button onclick="openEditAppointmentModal('${app.id}')" class="text-xs font-bold text-slate-600 hover:text-slate-900">Edit</button>
            </td>
          </tr>
        `;
      }).join("");
    }
  }

  // 2. 5-Doctor Columns Capacity Matrix View
  if (matrixContainer) {
    const specDocs = allDoctors.filter(d => d.speciality === currentSpec).slice(0, 5);
    
    matrixContainer.innerHTML = specDocs.map((doc, colIndex) => {
      const docApps = allAppointments.filter(a => a.doctorId === doc.id && !a.isCancelled);
      docApps.sort((a, b) => {
        const scoreA = a.priorityScore - (a.manualSlotOffset || 0) * 10;
        const scoreB = b.priorityScore - (b.manualSlotOffset || 0) * 10;
        return scoreB - scoreA;
      });

      let slotRowsHtml = "";
      for (let s = 0; s < 20; s++) {
        const app = docApps[s];
        const slotTime = getSlotTiming(s);

        if (app) {
          const riskTier = app.riskLevel || getRiskTier(app.priorityScore);
          const riskClass = getRiskBadgeClass(riskTier);
          slotRowsHtml += `
            <div onclick="viewPersonalDetails('${app.id}')" class="slot-cell cursor-pointer p-2.5 bg-white rounded-xl border border-slate-200 shadow-sm space-y-1">
              <div class="flex items-center justify-between text-[11px]">
                <span class="font-mono font-bold text-indigo-600">Slot ${s + 1} &bull; ${slotTime}</span>
              </div>
              <p class="font-bold text-xs text-slate-900 truncate">${app.patientName}</p>
              <div class="flex items-center justify-between text-[10px]">
                <span class="text-slate-500">${app.selectedSymptoms?.length || 0} Symptoms</span>
                <span class="px-1.5 py-0.5 rounded font-bold ${riskClass}">${riskTier}</span>
              </div>
            </div>
          `;
        } else {
          slotRowsHtml += `
            <div class="p-2 rounded-xl border border-dashed border-slate-200 bg-slate-100/50 flex items-center justify-between text-[11px] text-slate-400">
              <span>Slot ${s + 1} (${slotTime})</span>
              <span class="text-[10px] font-semibold text-emerald-600">Open</span>
            </div>
          `;
        }
      }

      return `
        <div class="bg-slate-100/80 rounded-2xl p-3 space-y-3 border border-slate-200 flex flex-col">
          <div class="pb-2 border-b border-slate-200 space-y-0.5">
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-extrabold text-indigo-600 uppercase tracking-wider">Col ${colIndex + 1}</span>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${doc.status === 'Available' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">${doc.status}</span>
            </div>
            <h4 class="font-extrabold text-slate-900 text-xs truncate">${doc.name}</h4>
            <p class="text-[10px] text-slate-500 truncate">${doc.designation} (${docApps.length}/20)</p>
          </div>
          <div class="space-y-1.5 flex-1 max-h-[500px] overflow-y-auto pr-1">
            ${slotRowsHtml}
          </div>
        </div>
      `;
    }).join("");
  }
}

// Apply Filters on Admin Patient Table (Page 2) - Status filter removed
function applyPatientFilters() {
  const tbody = document.getElementById("patientsTableBody");
  if (!tbody) return;

  const specFilter = document.getElementById("adminFilterSpeciality")?.value;
  const searchQuery = document.getElementById("adminSearchPatient")?.value.toLowerCase().trim();

  let filtered = allAppointments.filter(a => !a.isCancelled);

  if (specFilter) {
    filtered = filtered.filter(a => a.speciality === specFilter);
  }
  if (searchQuery) {
    filtered = filtered.filter(a => 
      a.patientName.toLowerCase().includes(searchQuery) ||
      (a.contact && a.contact.includes(searchQuery))
    );
  }

  // Sort by priority with manual offset
  filtered.sort((a, b) => {
    const scoreA = a.priorityScore - (a.manualSlotOffset || 0) * 10;
    const scoreB = b.priorityScore - (b.manualSlotOffset || 0) * 10;
    if (scoreB !== scoreA) return scoreB - scoreA;
    return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="px-4 py-8 text-center text-slate-400 text-sm">No patient appointments match the selected filters.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map((app, idx) => {
    const riskTier = app.riskLevel || getRiskTier(app.priorityScore);
    const riskClass = getRiskBadgeClass(riskTier);
    const slotTime = getSlotTiming(idx % 20);
    const formattedDate = new Date(app.appointmentDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    return `
      <tr class="hover:bg-slate-50/80 transition ${app.isLateRearranged ? 'bg-amber-50/60 font-semibold' : ''}">
        <td class="px-4 py-3.5">
          <div class="flex items-center space-x-2">
            <span class="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-xs font-bold">#${idx + 1}</span>
          </div>
        </td>
        <td class="px-4 py-3.5">
          <div class="font-bold text-slate-900">${app.patientName}</div>
          <div class="text-xs text-slate-400">${app.age}y &bull; ${app.gender} (${app.bloodGroup}) &bull; ${app.contact}</div>
        </td>
        <td class="px-4 py-3.5">
          <div class="font-bold text-slate-800">${formattedDate}</div>
          <div class="font-mono text-xs text-indigo-600 font-semibold">${slotTime}</div>
        </td>
        <td class="px-4 py-3.5">
          <div class="font-bold text-slate-800">${app.doctorName || 'Unassigned'}</div>
          <div class="text-xs text-emerald-700 font-semibold">${app.speciality}</div>
        </td>
        <td class="px-4 py-3.5">
          <span class="px-2.5 py-1 rounded-full text-xs font-bold ${riskClass}">
            ${riskTier}
          </span>
        </td>
        <td class="px-4 py-3.5 text-right space-x-2 whitespace-nowrap">
          <button onclick="viewPersonalDetails('${app.id}')" class="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg border border-emerald-200 transition">
            Personal Details
          </button>
          <!-- Late Button (Postpones slot) -->
          <button onclick="markPatientLate('${app.id}')" class="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold rounded-lg border border-amber-200 transition">
            Late
          </button>
          <button onclick="openEditAppointmentModal('${app.id}')" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition">
            Edit
          </button>
        </td>
      </tr>
    `;
  }).join("");
}

// Render Overview Quick Table (Admin Page 1)
function renderOverviewQueueTable() {
  const tbody = document.getElementById("overviewQueueTableBody");
  if (!tbody) return;

  const topApps = allAppointments
    .filter(a => !a.isCancelled)
    .sort((a, b) => {
      const scoreA = a.priorityScore - (a.manualSlotOffset || 0) * 10;
      const scoreB = b.priorityScore - (b.manualSlotOffset || 0) * 10;
      return scoreB - scoreA;
    })
    .slice(0, 5);

  if (topApps.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="px-4 py-6 text-center text-slate-400 text-xs">No active patients in queue.</td></tr>`;
    return;
  }

  tbody.innerHTML = topApps.map((app, idx) => {
    return `
      <tr class="hover:bg-slate-50 transition">
        <td class="px-4 py-3 font-bold text-slate-700">#${idx + 1}</td>
        <td class="px-4 py-3 font-bold text-slate-900">${app.patientName} (${app.age}y)</td>
        <td class="px-4 py-3 text-emerald-700 font-semibold text-xs">${app.speciality}</td>
        <td class="px-4 py-3 font-mono text-xs font-bold text-indigo-600">${getSlotTiming(idx)}</td>
        <td class="px-4 py-3 text-slate-700 text-xs font-medium">${app.doctorName}</td>
      </tr>
    `;
  }).join("");
}

function getRiskBadgeClass(riskLevel) {
  switch (riskLevel) {
    case "Critical Risk": return "bg-rose-100 text-rose-800 border border-rose-300";
    case "Severe Risk": return "bg-amber-100 text-amber-800 border border-amber-300";
    case "Moderate Risk": return "bg-blue-100 text-blue-800 border border-blue-300";
    case "Low Risk": default: return "bg-teal-100 text-teal-800 border border-teal-300";
  }
}

// Late Button Handler: Postpones patient slot to next adjacent slot
async function markPatientLate(appId) {
  try {
    const res = await fetch(`/api/appointments/${appId}/mark-late`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }
    });
    const data = await res.json();
    alert(`⏱️ Patient Marked Late: Slot rearranged to next adjacent position.`);
    await fetchAndRenderPatients();
    await fetchAndRenderStats();
  } catch (err) {
    console.error("Mark late error:", err);
  }
}

// View Personal Details Modal (Formula breakdown and wait hours removed)
function viewPersonalDetails(appId) {
  const app = allAppointments.find(a => a.id === appId);
  if (!app) return;

  const content = document.getElementById("modalPatientDetailsContent");
  const symptomsListHtml = (app.selectedSymptoms || []).map(s => `
    <span class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
      ${s.name}
    </span>
  `).join(" ") || "<span class='text-slate-400 text-xs'>No specific symptoms recorded</span>";

  content.innerHTML = `
    <div class="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
      <div><span class="text-slate-400 block">Full Name</span><span class="font-bold text-slate-900 text-sm">${app.patientName}</span></div>
      <div><span class="text-slate-400 block">Age / Gender</span><span class="font-bold text-slate-900 text-sm">${app.age} yrs &bull; ${app.gender}</span></div>
      <div><span class="text-slate-400 block">Blood Group</span><span class="font-bold text-rose-700 text-sm">${app.bloodGroup}</span></div>
      <div><span class="text-slate-400 block">Date of Birth</span><span class="font-bold text-slate-900">${app.dob || 'N/A'}</span></div>
      <div><span class="text-slate-400 block">Contact (+91)</span><span class="font-bold text-slate-900">${app.contact}</span></div>
      <div><span class="text-slate-400 block">Department</span><span class="font-bold text-emerald-700">${app.speciality}</span></div>
      <div><span class="text-slate-400 block">Allotted Doctor</span><span class="font-bold text-indigo-700">${app.doctorName}</span></div>
      <div><span class="text-slate-400 block">Appointment Date</span><span class="font-bold text-slate-900">${app.appointmentDate}</span></div>
      <div><span class="text-slate-400 block">Symptom Duration</span><span class="font-bold text-slate-900">${app.durationDays || 1} Days</span></div>
    </div>

    <div class="space-y-2">
      <h4 class="font-bold text-slate-800 text-xs uppercase tracking-wider">Clinical Symptoms Recorded:</h4>
      <div class="flex flex-wrap gap-2">${symptomsListHtml}</div>
    </div>

    ${app.otherSymptom ? `
      <div class="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs">
        <span class="font-bold text-amber-900">Other Specified Symptoms:</span>
        <p class="text-amber-800 mt-0.5">${app.otherSymptom}</p>
      </div>
    ` : ''}

    ${app.note ? `
      <div class="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
        <span class="font-bold text-slate-700">Patient Description / Clinical Note:</span>
        <p class="text-slate-600 mt-0.5">${app.note}</p>
      </div>
    ` : ''}
  `;

  openModal("patientDetailsModal");
}

// Edit Appointment Modal
function openEditAppointmentModal(appId) {
  const app = allAppointments.find(a => a.id === appId);
  if (!app) return;

  document.getElementById("editAppId").value = app.id;
  const docSelect = document.getElementById("editAppDoctor");
  if (docSelect) {
    docSelect.value = app.doctorId;
  }

  openModal("editAppointmentModal");
}

async function handleEditAppointmentSubmit(event) {
  event.preventDefault();
  const appId = document.getElementById("editAppId").value;
  const docId = document.getElementById("editAppDoctor").value;
  const targetDoc = allDoctors.find(d => d.id === docId);

  const payload = {
    doctorId: docId,
    doctorName: targetDoc ? targetDoc.name : undefined
  };

  try {
    const res = await fetch(`/api/appointments/${appId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      closeModal("editAppointmentModal");
      await fetchAndRenderPatients();
      await fetchAndRenderStats();
    }
  } catch (err) {
    console.error("Update error:", err);
  }
}

// Toggle doctor availability
async function toggleDoctorStatus(docId) {
  const doctor = allDoctors.find(d => d.id === docId);
  if (!doctor) return;
  const newStatus = doctor.status === "Available" ? "Unavailable" : "Available";

  try {
    const res = await fetch(`/api/doctors/${docId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus })
    });
    if (res.ok) {
      await fetchAndRenderDoctors();
      await fetchAndRenderPatients();
      await fetchAndRenderStats();
    }
  } catch (err) {
    console.error("Toggle doctor error:", err);
  }
}

async function deleteDoctor(docId) {
  if (!confirm("Are you sure you want to remove this doctor?")) return;
  try {
    const res = await fetch(`/api/doctors/${docId}`, { method: "DELETE" });
    if (res.ok) {
      selectedDoctorId = null;
      await fetchAndRenderDoctors();
      await fetchAndRenderPatients();
      await fetchAndRenderStats();
    }
  } catch (err) {
    console.error("Delete doctor error:", err);
  }
}

function openAddDoctorModal() {
  document.getElementById("doctorModalTitle").innerText = "Add New Specialist Doctor";
  document.getElementById("doctorIdInput").value = "";
  document.getElementById("doctorNameInput").value = "";
  document.getElementById("doctorDesignationInput").value = "";
  document.getElementById("doctorQualificationsInput").value = "";
  document.getElementById("doctorExpInput").value = 10;
  document.getElementById("doctorOpdInput").value = "OPD-105";
  document.getElementById("doctorStatusInput").value = "Available";
  openModal("doctorModal");
}

function openEditDoctorModal(docId) {
  const doc = allDoctors.find(d => d.id === docId);
  if (!doc) return;

  document.getElementById("doctorModalTitle").innerText = `Edit Doctor: ${doc.name}`;
  document.getElementById("doctorIdInput").value = doc.id;
  document.getElementById("doctorNameInput").value = doc.name;
  document.getElementById("doctorSpecialityInput").value = doc.speciality;
  document.getElementById("doctorDesignationInput").value = doc.designation;
  document.getElementById("doctorQualificationsInput").value = doc.qualifications;
  document.getElementById("doctorExpInput").value = doc.experienceYears || 10;
  document.getElementById("doctorOpdInput").value = doc.opdRoom;
  document.getElementById("doctorStatusInput").value = doc.status;
  openModal("doctorModal");
}

async function handleDoctorFormSubmit(event) {
  event.preventDefault();
  const docId = document.getElementById("doctorIdInput").value;
  const expYears = parseInt(document.getElementById("doctorExpInput").value) || 5;

  const payload = {
    name: document.getElementById("doctorNameInput").value.trim(),
    speciality: document.getElementById("doctorSpecialityInput").value,
    designation: document.getElementById("doctorDesignationInput").value.trim(),
    qualifications: document.getElementById("doctorQualificationsInput").value.trim(),
    experienceYears: expYears,
    experience: `${expYears} Years Exp.`,
    opdRoom: document.getElementById("doctorOpdInput").value.trim(),
    status: document.getElementById("doctorStatusInput").value
  };

  try {
    let res;
    if (docId) {
      res = await fetch(`/api/doctors/${docId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } else {
      res = await fetch("/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    }

    if (res.ok) {
      closeModal("doctorModal");
      const savedDoc = await res.json();
      selectedDoctorId = savedDoc.id;
      await fetchAndRenderDoctors();
      await fetchAndRenderStats();
    }
  } catch (err) {
    console.error("Doctor save error:", err);
  }
}
