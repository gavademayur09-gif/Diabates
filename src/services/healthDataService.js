// Health Data Service for managing patient data and CSV operations

// Sample data based on the CSV structure
const samplePatients = [
    {
        id: "PAT001",
        gender: "Female",
        age: 80.0,
        hypertension: 0,
        heart_disease: 1,
        smoking_history: "never",
        bmi: 25.19,
        HbA1c_level: 6.6,
        blood_glucose_level: 140,
        diabetes: 0,
        name: "Sarah Johnson",
        lastCheckup: "2024-01-15",
        vitals: {
            bloodPressure: "135/85",
            heartRate: "72 bpm",
            temperature: "98.6°F",
            weight: "145 lbs",
            height: "5'4\""
        }
    },
    {
        id: "PAT002",
        gender: "Male",
        age: 28.0,
        hypertension: 0,
        heart_disease: 0,
        smoking_history: "never",
        bmi: 27.32,
        HbA1c_level: 5.7,
        blood_glucose_level: 158,
        diabetes: 0,
        name: "Michael Chen",
        lastCheckup: "2024-01-20",
        vitals: {
            bloodPressure: "118/76",
            heartRate: "68 bpm",
            temperature: "98.4°F",
            weight: "170 lbs",
            height: "5'10\""
        }
    },
    {
        id: "PAT003",
        gender: "Female",
        age: 44.0,
        hypertension: 0,
        heart_disease: 0,
        smoking_history: "never",
        bmi: 19.31,
        HbA1c_level: 6.5,
        blood_glucose_level: 200,
        diabetes: 1,
        name: "Emily Rodriguez",
        lastCheckup: "2024-01-18",
        vitals: {
            bloodPressure: "142/88",
            heartRate: "78 bpm",
            temperature: "98.8°F",
            weight: "125 lbs",
            height: "5'6\""
        }
    },
    {
        id: "PAT004",
        gender: "Male",
        age: 76.0,
        hypertension: 1,
        heart_disease: 1,
        smoking_history: "current",
        bmi: 20.14,
        HbA1c_level: 4.8,
        blood_glucose_level: 155,
        diabetes: 0,
        name: "Robert Wilson",
        lastCheckup: "2024-01-12",
        vitals: {
            bloodPressure: "160/95",
            heartRate: "82 bpm",
            temperature: "98.2°F",
            weight: "155 lbs",
            height: "5'8\""
        }
    },
    {
        id: "PAT005",
        gender: "Female",
        age: 36.0,
        hypertension: 0,
        heart_disease: 0,
        smoking_history: "current",
        bmi: 23.45,
        HbA1c_level: 5.0,
        blood_glucose_level: 155,
        diabetes: 0,
        name: "Jennifer Davis",
        lastCheckup: "2024-01-22",
        vitals: {
            bloodPressure: "120/80",
            heartRate: "75 bpm",
            temperature: "98.6°F",
            weight: "140 lbs",
            height: "5'5\""
        }
    }
];

// Health reports for each patient
const healthReports = {
    "PAT001": [
        { id: 'RPT-001-001', date: '2024-01-15', type: 'Blood Test', status: 'Normal', aiAnalysis: 'All parameters within normal range for age group' },
        { id: 'RPT-001-002', date: '2024-01-10', type: 'ECG', status: 'Normal', aiAnalysis: 'Regular sinus rhythm, minor age-related changes' },
        { id: 'RPT-001-003', date: '2024-01-05', type: 'X-Ray', status: 'Normal', aiAnalysis: 'Clear chest X-ray, no significant findings' }
    ],
    "PAT002": [
        { id: 'RPT-002-001', date: '2024-01-20', type: 'Blood Test', status: 'Normal', aiAnalysis: 'All parameters within normal range' },
        { id: 'RPT-002-002', date: '2024-01-15', type: 'ECG', status: 'Normal', aiAnalysis: 'Regular sinus rhythm, no abnormalities detected' }
    ],
    "PAT003": [
        { id: 'RPT-003-001', date: '2024-01-18', type: 'Blood Test', status: 'Abnormal', aiAnalysis: 'Elevated glucose levels detected, diabetes management needed' },
        { id: 'RPT-003-002', date: '2024-01-12', type: 'HbA1c Test', status: 'Abnormal', aiAnalysis: 'HbA1c levels indicate diabetes, medication adjustment recommended' }
    ],
    "PAT004": [
        { id: 'RPT-004-001', date: '2024-01-12', type: 'Blood Test', status: 'Abnormal', aiAnalysis: 'Hypertension and heart disease indicators present' },
        { id: 'RPT-004-002', date: '2024-01-08', type: 'ECG', status: 'Abnormal', aiAnalysis: 'Irregular heart rhythm detected, cardiology consultation advised' }
    ],
    "PAT005": [
        { id: 'RPT-005-001', date: '2024-01-22', type: 'Blood Test', status: 'Normal', aiAnalysis: 'All parameters within normal range' },
        { id: 'RPT-005-002', date: '2024-01-18', type: 'Lung Function', status: 'Abnormal', aiAnalysis: 'Reduced lung capacity due to smoking history' }
    ]
};

// AI Analysis templates based on patient data
const generateAIAnalysis = (patient) => {
    const riskFactors = [];
    const recommendations = [];
    
    if (patient.hypertension) riskFactors.push("Hypertension");
    if (patient.heart_disease) riskFactors.push("Heart Disease");
    if (patient.diabetes) riskFactors.push("Diabetes");
    if (patient.smoking_history === "current") riskFactors.push("Current Smoking");
    if (patient.bmi > 30) riskFactors.push("High BMI");
    if (patient.HbA1c_level > 6.5) riskFactors.push("Elevated HbA1c");
    if (patient.blood_glucose_level > 140) riskFactors.push("High Blood Glucose");
    
    if (patient.diabetes) {
        recommendations.push("Monitor blood glucose levels regularly");
        recommendations.push("Follow diabetes management plan");
        recommendations.push("Schedule regular HbA1c testing");
    }
    
    if (patient.hypertension) {
        recommendations.push("Monitor blood pressure daily");
        recommendations.push("Reduce sodium intake");
        recommendations.push("Consider medication adjustment");
    }
    
    if (patient.heart_disease) {
        recommendations.push("Cardiology follow-up recommended");
        recommendations.push("Monitor heart rhythm");
        recommendations.push("Lifestyle modifications advised");
    }
    
    if (patient.smoking_history === "current") {
        recommendations.push("Smoking cessation program recommended");
        recommendations.push("Lung function monitoring");
        recommendations.push("Cardiovascular risk assessment");
    }
    
    if (recommendations.length === 0) {
        recommendations.push("Continue current healthy lifestyle");
        recommendations.push("Regular check-ups recommended");
        recommendations.push("Maintain balanced diet and exercise");
    }
    
    return {
        summary: riskFactors.length > 0 
            ? `Analysis shows ${riskFactors.length} risk factor(s): ${riskFactors.join(", ")}. Regular monitoring recommended.`
            : "All health parameters are within normal range. Continue current healthy lifestyle.",
        recommendations,
        riskFactors: riskFactors.length > 0 ? riskFactors.join(", ") : "Low risk profile",
        nextSteps: recommendations.length > 0 ? recommendations[0] : "Regular monitoring recommended"
    };
};

// Service functions
export const healthDataService = {
    // Get patient by ID
    getPatientById: (patientId) => {
        const patient = samplePatients.find(p => p.id === patientId);
        if (patient) {
            return {
                ...patient,
                aiAnalysis: generateAIAnalysis(patient),
                reports: healthReports[patientId] || []
            };
        }
        return null;
    },
    
    // Get all patients (for admin view)
    getAllPatients: () => {
        return samplePatients.map(patient => ({
            ...patient,
            aiAnalysis: generateAIAnalysis(patient),
            reports: healthReports[patient.id] || []
        }));
    },
    
    // Search patients by name or ID
    searchPatients: (query) => {
        const lowerQuery = query.toLowerCase();
        return samplePatients.filter(patient => 
            patient.id.toLowerCase().includes(lowerQuery) ||
            patient.name.toLowerCase().includes(lowerQuery)
        );
    },
    
    // Get patient vitals
    getPatientVitals: (patientId) => {
        const patient = samplePatients.find(p => p.id === patientId);
        if (!patient) return null;
        
        return [
            { label: 'Blood Pressure', value: patient.vitals.bloodPressure, status: patient.hypertension ? 'High' : 'Normal', trend: 'stable', color: patient.hypertension ? 'text-red-600' : 'text-green-600' },
            { label: 'Heart Rate', value: patient.vitals.heartRate, status: 'Normal', trend: 'stable', color: 'text-green-600' },
            { label: 'Blood Glucose', value: `${patient.blood_glucose_level} mg/dL`, status: patient.diabetes ? 'High' : 'Normal', trend: 'stable', color: patient.diabetes ? 'text-red-600' : 'text-green-600' },
            { label: 'HbA1c', value: `${patient.HbA1c_level}%`, status: patient.HbA1c_level > 6.5 ? 'High' : 'Normal', trend: 'stable', color: patient.HbA1c_level > 6.5 ? 'text-red-600' : 'text-green-600' },
            { label: 'BMI', value: patient.bmi.toFixed(1), status: patient.bmi > 30 ? 'High' : patient.bmi > 25 ? 'Overweight' : 'Normal', trend: 'stable', color: patient.bmi > 30 ? 'text-red-600' : patient.bmi > 25 ? 'text-yellow-600' : 'text-green-600' },
            { label: 'Temperature', value: patient.vitals.temperature, status: 'Normal', trend: 'stable', color: 'text-green-600' }
        ];
    },
    
    // Get available patient IDs for testing
    getAvailablePatientIds: () => {
        return samplePatients.map(p => p.id);
    }
};

export default healthDataService;
