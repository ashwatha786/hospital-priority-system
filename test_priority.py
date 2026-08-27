import unittest
from app import normalize_symptom, calculate_logarithmic_score, evaluate_patient_severity, get_risk_tier, get_slot_timing

class TestKangeyamPrioritySystem(unittest.TestCase):

    def test_logarithmic_scoring_acute_emergency(self):
        # 3 symptoms: Chest pain (intensity 5, weight 2.0, days 1), Pain in left arm (intensity 5, weight 2.0, days 1), Shortness of breath (intensity 4, weight 1.6, days 1)
        # days = 1 -> 1 + ln(1) = 1.0
        # s1: 5 * 1.0 * 2.0 = 10.0
        # s2: 5 * 1.0 * 2.0 = 10.0
        # s3: 4 * 1.0 * 1.6 = 6.4
        # Total = 26.4 -> Severe Risk (> 25)
        symptoms = [
            {"id": "cd1", "name": "Chest pain", "intensity": 5, "weight": 2.0, "days": 1},
            {"id": "cd2", "name": "Pain spreading to left arm or jaw", "intensity": 5, "weight": 2.0, "days": 1},
            {"id": "cd3", "name": "Shortness of breath with light walking", "intensity": 4, "weight": 1.6, "days": 1}
        ]
        res = evaluate_patient_severity(symptoms)
        self.assertAlmostEqual(res["severityScore"], 26.4, places=2)
        self.assertEqual(res["riskLevel"], "Severe Risk")

    def test_logarithmic_scoring_routine_fever(self):
        # Fever (intensity 3, weight 1.0, days 4)
        # Body aches (intensity 2, weight 1.0, days 4)
        # 1 + ln(4) = 1 + 1.386294 = 2.386294
        # s1: 3 * 2.386294 * 1.0 = 7.15888
        # s2: 2 * 2.386294 * 1.0 = 4.77259
        # Total = 11.93 -> Moderate Risk (> 10, <= 25)
        symptoms = [
            {"id": "c1", "name": "Fever", "intensity": 3, "weight": 1.0, "days": 4},
            {"id": "c4", "name": "Body Aches", "intensity": 2, "weight": 1.0, "days": 4}
        ]
        res = evaluate_patient_severity(symptoms)
        self.assertAlmostEqual(res["severityScore"], 11.93, places=2)
        self.assertEqual(res["riskLevel"], "Moderate Risk")

    def test_risk_tiers(self):
        self.assertEqual(get_risk_tier(8.5), "Low Risk")
        self.assertEqual(get_risk_tier(18.0), "Moderate Risk")
        self.assertEqual(get_risk_tier(35.0), "Severe Risk")
        self.assertEqual(get_risk_tier(65.0), "Critical Risk")

    def test_slot_timing(self):
        self.assertEqual(get_slot_timing(0), "9:00 AM")
        self.assertEqual(get_slot_timing(1), "9:20 AM")
        self.assertEqual(get_slot_timing(3), "10:00 AM")
        self.assertEqual(get_slot_timing(19), "3:20 PM")

if __name__ == '__main__':
    unittest.main()
