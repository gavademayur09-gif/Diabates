const mongoose = require('mongoose');

const diabetesDataSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: [true, 'Patient reference is required']
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User who recorded the data is required']
  },
  date: {
    type: Date,
    default: Date.now,
    required: [true, 'Date is required']
  },
  // Basic measurements
  bloodGlucose: {
    fasting: {
      value: {
        type: Number,
        min: 0,
        max: 1000
      },
      unit: {
        type: String,
        enum: ['mg/dL', 'mmol/L'],
        default: 'mg/dL'
      },
      timeOfDay: {
        type: String,
        enum: ['fasting', 'postprandial', 'random', 'bedtime'],
        default: 'fasting'
      }
    },
    postprandial: {
      value: {
        type: Number,
        min: 0,
        max: 1000
      },
      unit: {
        type: String,
        enum: ['mg/dL', 'mmol/L'],
        default: 'mg/dL'
      },
      hoursAfterMeal: {
        type: Number,
        min: 1,
        max: 4
      }
    }
  },
  hba1c: {
    value: {
      type: Number,
      min: 0,
      max: 20
    },
    unit: {
      type: String,
      enum: ['%', 'mmol/mol'],
      default: '%'
    },
    date: Date
  },
  // Additional diabetes markers
  insulinLevel: {
    value: {
      type: Number,
      min: 0,
      max: 1000
    },
    unit: {
      type: String,
      enum: ['mIU/L', 'pmol/L'],
      default: 'mIU/L'
    }
  },
  cPeptide: {
    value: {
      type: Number,
      min: 0,
      max: 100
    },
    unit: {
      type: String,
      enum: ['ng/mL', 'nmol/L'],
      default: 'ng/mL'
    }
  },
  // Risk factors and symptoms
  symptoms: [{
    type: String,
    enum: [
      'frequent_urination',
      'excessive_thirst',
      'increased_hunger',
      'unexplained_weight_loss',
      'fatigue',
      'blurred_vision',
      'slow_healing_wounds',
      'frequent_infections',
      'tingling_numbness',
      'none'
    ]
  }],
  riskFactors: [{
    type: String,
    enum: [
      'family_history',
      'obesity',
      'sedentary_lifestyle',
      'high_blood_pressure',
      'high_cholesterol',
      'gestational_diabetes',
      'polycystic_ovary_syndrome',
      'age_over_45',
      'ethnicity_high_risk',
      'none'
    ]
  }],
  // Treatment and medication
  medications: [{
    name: {
      type: String,
      required: true
    },
    dosage: String,
    frequency: String,
    startDate: Date,
    endDate: Date,
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  insulinTherapy: {
    isOnInsulin: {
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      enum: ['rapid_acting', 'short_acting', 'intermediate_acting', 'long_acting', 'mixed'],
      required: function() { return this.insulinTherapy.isOnInsulin; }
    },
    dosage: String,
    injectionTimes: [String]
  },
  // Lifestyle factors
  lifestyle: {
    diet: {
      type: String,
      enum: ['diabetic_diet', 'low_carb', 'mediterranean', 'regular', 'other']
    },
    exercise: {
      frequency: {
        type: String,
        enum: ['never', 'rarely', '1_2_times_week', '3_4_times_week', 'daily']
      },
      duration: Number, // in minutes
      type: [String] // e.g., ['walking', 'swimming', 'cycling']
    },
    smoking: {
      type: String,
      enum: ['never', 'former', 'current'],
      default: 'never'
    },
    alcohol: {
      type: String,
      enum: ['never', 'rarely', 'moderate', 'heavy'],
      default: 'never'
    }
  },
  // AI Analysis Results
  aiAnalysis: {
    prediction: {
      type: String,
      enum: ['low_risk', 'moderate_risk', 'high_risk', 'diabetic'],
      default: 'low_risk'
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100
    },
    riskScore: {
      type: Number,
      min: 0,
      max: 100
    },
    recommendations: [String],
    analysisDate: Date,
    modelVersion: String
  },
  // Medical notes
  notes: [{
    content: String,
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  // Status and flags
  status: {
    type: String,
    enum: ['active', 'archived', 'deleted'],
    default: 'active'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
diabetesDataSchema.index({ patient: 1, date: -1 });
diabetesDataSchema.index({ 'aiAnalysis.prediction': 1 });
diabetesDataSchema.index({ 'bloodGlucose.fasting.value': 1 });
diabetesDataSchema.index({ hba1c: 1 });

// Virtual for fasting glucose status
diabetesDataSchema.virtual('fastingGlucoseStatus').get(function() {
  if (!this.bloodGlucose.fasting.value) return 'not_measured';
  
  const value = this.bloodGlucose.fasting.value;
  if (value < 100) return 'normal';
  if (value < 126) return 'prediabetic';
  return 'diabetic';
});

// Virtual for HbA1c status
diabetesDataSchema.virtual('hba1cStatus').get(function() {
  if (!this.hba1c.value) return 'not_measured';
  
  const value = this.hba1c.value;
  if (value < 5.7) return 'normal';
  if (value < 6.5) return 'prediabetic';
  return 'diabetic';
});

// Virtual for overall diabetes risk
diabetesDataSchema.virtual('overallRisk').get(function() {
  let riskScore = 0;
  
  // Blood glucose risk
  if (this.fastingGlucoseStatus === 'diabetic') riskScore += 30;
  else if (this.fastingGlucoseStatus === 'prediabetic') riskScore += 15;
  
  // HbA1c risk
  if (this.hba1cStatus === 'diabetic') riskScore += 30;
  else if (this.hba1cStatus === 'prediabetic') riskScore += 15;
  
  // Age risk
  if (this.patient && this.patient.age > 45) riskScore += 10;
  
  // BMI risk (if available)
  if (this.patient && this.patient.bmi > 30) riskScore += 10;
  
  // Family history risk
  if (this.riskFactors.includes('family_history')) riskScore += 15;
  
  if (riskScore >= 60) return 'high';
  if (riskScore >= 30) return 'moderate';
  return 'low';
});

// Ensure virtuals are serialized
diabetesDataSchema.set('toJSON', { virtuals: true });
diabetesDataSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('DiabetesData', diabetesDataSchema);
