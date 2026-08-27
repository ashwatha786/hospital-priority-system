/**
 * Kangeyam Multi Speciality Hospital - Clinical Severity Score Engine
 * Provides multiple mathematical models to accurately score symptom severity
 * ensuring score increases monotonically with duration and intensity.
 */

// Configuration Constants
const INTENSITY_RANGE = { MIN: 1, MAX: 5 };

const RISK_TIERS = {
  LOW: { maxScore: 10, label: 'Low Risk' },
  MODERATE: { maxScore: 25, label: 'Moderate Risk' },
  SEVERE: { maxScore: 50, label: 'Severe Risk' },
  CRITICAL: { maxScore: Infinity, label: 'Critical Risk' }
};

/**
 * Normalizes and validates individual symptom data.
 */
function normalizeSymptom(symptom) {
  const intensity = Math.min(
    Math.max(Number(symptom.intensity) || 1, INTENSITY_RANGE.MIN),
    INTENSITY_RANGE.MAX
  );
  const days = Math.max(Number(symptom.days) || 1, 1);
  const weight = Math.max(Number(symptom.weight) || 1.0, 0.1);

  return { name: symptom.name || 'Unspecified Symptom', intensity, days, weight };
}

/**
 * 1. Cumulative Linear Model
 * Best for acute illness tracking where prolonged duration multiplies total burden.
 * Score = sum(Intensity * Days * Weight)
 */
function calculateCumulativeScore(symptoms) {
  return symptoms.reduce((total, item) => {
    const s = normalizeSymptom(item);
    return total + (s.intensity * s.days * s.weight);
  }, 0);
}

/**
 * 2. Weighted Base + Linear Scaling Model
 * Best for preventing duration from overwhelming initial high intensity.
 * Score = sum((Intensity + (alpha * Days)) * Weight)
 */
function calculateWeightedBaseScore(symptoms, alpha = 0.25) {
  return symptoms.reduce((total, item) => {
    const s = normalizeSymptom(item);
    const durationBonus = alpha * s.days;
    return total + ((s.intensity + durationBonus) * s.weight);
  }, 0);
}

/**
 * 3. Logarithmic Chronicity Model (Recommended Default)
 * Applies diminishing returns to duration so long term chronic conditions 
 * steadily increase risk without exponentially spiking the score.
 * Score = sum(Intensity * (1 + ln(Days)) * Weight)
 */
function calculateLogarithmicScore(symptoms) {
  return symptoms.reduce((total, item) => {
    const s = normalizeSymptom(item);
    const timeFactor = 1 + Math.log(s.days);
    return total + (s.intensity * timeFactor * s.weight);
  }, 0);
}

/**
 * Maps calculated score to clinical risk tiers.
 */
function getRiskTier(score) {
  if (score <= RISK_TIERS.LOW.maxScore) return RISK_TIERS.LOW.label;
  if (score <= RISK_TIERS.MODERATE.maxScore) return RISK_TIERS.MODERATE.label;
  if (score <= RISK_TIERS.SEVERE.maxScore) return RISK_TIERS.SEVERE.label;
  return RISK_TIERS.CRITICAL.label;
}

/**
 * Main Backend API Entry Point
 * @param {Array<Object>} symptomsList - Array of symptom objects
 * @param {String} model - Formula model: 'logarithmic' | 'cumulative' | 'weighted'
 * @returns {Object} Comprehensive evaluation result
 */
function evaluatePatientSeverity(symptomsList = [], model = 'logarithmic') {
  if (!Array.isArray(symptomsList) || symptomsList.length === 0) {
    return {
      success: false,
      error: 'Invalid or empty symptoms list provided.'
    };
  }

  let rawScore = 0;

  switch (model.toLowerCase()) {
    case 'cumulative':
      rawScore = calculateCumulativeScore(symptomsList);
      break;
    case 'weighted':
      rawScore = calculateWeightedBaseScore(symptomsList);
      break;
    case 'logarithmic':
    default:
      rawScore = calculateLogarithmicScore(symptomsList);
      break;
  }

  const finalScore = Number(rawScore.toFixed(2));
  const riskLevel = getRiskTier(finalScore);

  return {
    success: true,
    modelUsed: model,
    totalSymptomsCount: symptomsList.length,
    severityScore: finalScore,
    riskLevel: riskLevel,
    evaluatedAt: new Date().toISOString()
  };
}

/**
 * Format slot time based on slot index (0 = 09:00 AM, 20-min slots)
 */
function getSlotTiming(slotIndex) {
  const startHour = 9;
  const totalMinutes = slotIndex * 20;
  const hour = startHour + Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const formattedMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour > 12 ? hour - 12 : hour;
  return `${displayHour}:${formattedMinutes} ${period}`;
}

/**
 * Round-robin doctor allocation per speciality:
 * - Up to 5 doctors per department
 * - Each doctor has max capacity of 20 slots per day
 */
function allocateDoctorRoundRobin(doctorsInSpeciality, existingAppointmentsForDate) {
  if (!doctorsInSpeciality || doctorsInSpeciality.length === 0) return null;

  const availableDoctors = doctorsInSpeciality.filter(d => d.status !== "Unavailable" && d.status !== "On Leave");
  if (availableDoctors.length === 0) return null;

  const doctorCounts = {};
  availableDoctors.forEach(d => {
    doctorCounts[d.id] = 0;
  });

  existingAppointmentsForDate.forEach(app => {
    if (app.doctorId && doctorCounts.hasOwnProperty(app.doctorId) && app.status !== "Cancelled") {
      doctorCounts[app.doctorId]++;
    }
  });

  const eligibleDoctors = availableDoctors.filter(d => doctorCounts[d.id] < 20);
  if (eligibleDoctors.length === 0) return null;

  eligibleDoctors.sort((a, b) => {
    const countA = doctorCounts[a.id];
    const countB = doctorCounts[b.id];
    if (countA !== countB) return countA - countB;
    return a.id.localeCompare(b.id);
  });

  return eligibleDoctors[0];
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    INTENSITY_RANGE,
    RISK_TIERS,
    normalizeSymptom,
    calculateCumulativeScore,
    calculateWeightedBaseScore,
    calculateLogarithmicScore,
    getRiskTier,
    evaluatePatientSeverity,
    getSlotTiming,
    allocateDoctorRoundRobin
  };
}
