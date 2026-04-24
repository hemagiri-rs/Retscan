// Mock patient data
export const mockPatient = {
  id: 'PAT-2024-001',
  firstName: 'Arjun',
  lastName: 'Sharma',
  email: 'arjun.sharma@email.com',
  phone: '+91 98765 43210',
  dob: '1985-06-15',
  gender: 'Male',
  age: 40,
  registeredAt: '2024-01-10',
};

// Mock reports data
export const mockReports = [
  {
    id: 'RPT-2024-001',
    date: '2024-04-10',
    eye: 'Right Eye',
    drStage: 'No DR',
    riskLevel: 'Low',
    confidence: 92,
    recommendations: 'Annual eye exam recommended.',
    imageUrl: null,
  },
  {
    id: 'RPT-2024-002',
    date: '2024-03-22',
    eye: 'Left Eye',
    drStage: 'Mild DR',
    riskLevel: 'Mild',
    confidence: 87,
    recommendations: 'Follow up in 6 months.',
    imageUrl: null,
  },
  {
    id: 'RPT-2024-003',
    date: '2024-02-14',
    eye: 'Right Eye',
    drStage: 'Moderate DR',
    riskLevel: 'Moderate',
    confidence: 81,
    recommendations: 'Ophthalmologist consultation required.',
    imageUrl: null,
  },
  {
    id: 'RPT-2024-004',
    date: '2024-01-05',
    eye: 'Left Eye',
    drStage: 'No DR',
    riskLevel: 'Low',
    confidence: 95,
    recommendations: 'Annual eye exam recommended.',
    imageUrl: null,
  },
];

export const drStageInfo = {
  'No DR': {
    color: 'no-dr',
    description: 'No signs of diabetic retinopathy detected.',
    frequency: 'Annual eye examination',
    dos: [
      'Maintain blood sugar levels within target range',
      'Have annual eye examinations',
      'Follow a healthy diet rich in vegetables and fruits',
      'Exercise regularly (30 mins/day)',
      'Monitor blood pressure and cholesterol',
    ],
    donts: [
      "Don't skip your diabetes medication",
      "Don't ignore changes in vision",
      "Don't smoke or consume alcohol excessively",
      "Don't miss annual diabetic eye screenings",
    ],
    sugarReminder: 'Target HbA1c: < 7.0%. Check blood glucose at least twice daily.',
  },
  'Mild DR': {
    color: 'mild',
    description: 'Early signs of diabetic retinopathy. Small areas of balloon-like swelling in the retina.',
    frequency: 'Eye examination every 6 months',
    dos: [
      'Schedule a follow-up eye exam in 6 months',
      'Strictly control blood sugar levels (HbA1c < 7%)',
      'Monitor blood pressure daily (target < 130/80 mmHg)',
      'Report any vision changes immediately',
      'Take prescribed medications regularly',
    ],
    donts: [
      "Don't delay follow-up appointments",
      "Don't engage in high-impact exercises without medical clearance",
      "Don't smoke — it accelerates retinopathy progression",
      "Don't skip blood glucose monitoring",
    ],
    sugarReminder: 'Target HbA1c: < 7.0%. Check blood glucose 3–4x daily. Report readings > 200 mg/dL.',
  },
  'Moderate DR': {
    color: 'moderate',
    description: 'Moderate retinopathy with blood vessel blockages in the retina.',
    frequency: 'Eye examination every 3–4 months',
    dos: [
      'Consult an ophthalmologist immediately',
      'Follow ophthalmologist treatment plan strictly',
      'Intensify blood sugar control',
      'Keep a daily log of blood sugar readings',
      'Attend all follow-up appointments',
    ],
    donts: [
      "Don't engage in strenuous physical activity without clearance",
      "Don't ignore any sudden vision changes",
      "Don't consume high-glycemic foods",
      "Don't miss medication doses",
    ],
    sugarReminder: 'Urgent: HbA1c target < 6.5%. Monitor glucose 4–6x daily. Consult endocrinologist.',
  },
  'Severe DR': {
    color: 'severe',
    description: 'Severe retinopathy with significant blood vessel blockages and high risk of vision loss.',
    frequency: 'Immediate ophthalmologist consultation',
    dos: [
      'URGENT: See a retinal specialist immediately',
      'Hospitalization may be required for treatment',
      'Strict blood pressure control (< 120/80 mmHg)',
      'Follow laser treatment or injection schedule',
      'Complete bed rest if advised',
    ],
    donts: [
      "Don't delay specialist consultation",
      "Don't exert yourself physically",
      "Don't ignore any vision changes — act immediately",
      "Don't eat high-sugar foods under any circumstances",
    ],
    sugarReminder: 'CRITICAL: Maintain blood glucose 80–130 mg/dL (fasting). Intensive insulin therapy may be needed.',
  },
};

export const getRiskBadgeClass = (riskLevel) => {
  const map = {
    'Low': 'badge-no-dr',
    'Mild': 'badge-mild',
    'Moderate': 'badge-moderate',
    'Severe': 'badge-severe',
    'Proliferative': 'badge-proliferative',
  };
  return map[riskLevel] || 'badge-no-dr';
};

export const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};
