const mongoose = require('mongoose');

const healthReportSchema = new mongoose.Schema({
  reportId: {
    type: String,
    required: [true, 'Report ID is required'],
    unique: true,
    trim: true
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: [true, 'Patient is required']
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User who uploaded is required']
  },
  fileName: {
    type: String,
    required: [true, 'File name is required']
  },
  originalName: {
    type: String,
    required: [true, 'Original file name is required']
  },
  filePath: {
    type: String,
    required: [true, 'File path is required']
  },
  fileSize: {
    type: Number,
    required: [true, 'File size is required']
  },
  fileType: {
    type: String,
    required: [true, 'File type is required']
  },
  uploadDate: {
    type: Date,
    default: Date.now
  },
  reportType: {
    type: String,
    enum: ['blood_test', 'xray', 'mri', 'ct_scan', 'ultrasound', 'ecg', 'other'],
    required: [true, 'Report type is required']
  },
  status: {
    type: String,
    enum: ['uploaded', 'processing', 'analyzed', 'error'],
    default: 'uploaded'
  },
  aiAnalysis: {
    summary: String,
    findings: [String],
    recommendations: [String],
    riskFactors: String,
    confidence: {
      type: Number,
      min: 0,
      max: 100
    },
    analysisDate: Date,
    modelVersion: String
  },
  medicalNotes: [{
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
  tags: [String],
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  isArchived: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for search functionality
healthReportSchema.index({ 
  reportId: 'text', 
  fileName: 'text', 
  reportType: 'text',
  tags: 'text'
});

// Index for patient and date queries
healthReportSchema.index({ patient: 1, uploadDate: -1 });
healthReportSchema.index({ status: 1, uploadDate: -1 });

// Virtual for file size in MB
healthReportSchema.virtual('fileSizeMB').get(function() {
  return (this.fileSize / (1024 * 1024)).toFixed(2);
});

// Virtual for days since upload
healthReportSchema.virtual('daysSinceUpload').get(function() {
  const now = new Date();
  const upload = new Date(this.uploadDate);
  const diffTime = Math.abs(now - upload);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

// Ensure virtuals are serialized
healthReportSchema.set('toJSON', { virtuals: true });
healthReportSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('HealthReport', healthReportSchema);
