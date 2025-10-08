const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult, query } = require('express-validator');
const HealthReport = require('../models/HealthReport');
const Patient = require('../models/Patient');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = process.env.UPLOAD_PATH || './uploads';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, JPG, PNG, DOC, DOCX files are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB default
  },
  fileFilter: fileFilter
});

// @route   GET /api/health-reports
// @desc    Get all health reports with pagination and filters
// @access  Private
router.get('/', auth, [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('patient').optional().isMongoId(),
  query('status').optional().isIn(['uploaded', 'processing', 'analyzed', 'error']),
  query('reportType').optional().isIn(['blood_test', 'xray', 'mri', 'ct_scan', 'ultrasound', 'ecg', 'other']),
  query('priority').optional().isIn(['low', 'medium', 'high', 'urgent'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build query
    let query = {};
    
    if (req.query.patient) {
      query.patient = req.query.patient;
    }
    
    if (req.query.status) {
      query.status = req.query.status;
    }
    
    if (req.query.reportType) {
      query.reportType = req.query.reportType;
    }
    
    if (req.query.priority) {
      query.priority = req.query.priority;
    }

    // Execute query with pagination
    const reports = await HealthReport.find(query)
      .populate('patient', 'patientId firstName lastName')
      .populate('uploadedBy', 'firstName lastName email')
      .sort({ uploadDate: -1 })
      .skip(skip)
      .limit(limit);

    // Get total count
    const total = await HealthReport.countDocuments(query);

    res.json({
      reports,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalReports: total,
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ message: 'Server error while fetching reports' });
  }
});

// @route   GET /api/health-reports/:id
// @desc    Get health report by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const report = await HealthReport.findById(req.params.id)
      .populate('patient', 'patientId firstName lastName dateOfBirth gender')
      .populate('uploadedBy', 'firstName lastName email role')
      .populate('medicalNotes.author', 'firstName lastName');

    if (!report) {
      return res.status(404).json({ message: 'Health report not found' });
    }

    res.json({ report });
  } catch (error) {
    console.error('Get report error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Health report not found' });
    }
    res.status(500).json({ message: 'Server error while fetching report' });
  }
});

// @route   POST /api/health-reports/upload
// @desc    Upload a new health report
// @access  Private (Doctors, Nurses, Admin)
router.post('/upload', [
  auth,
  authorize('doctor', 'nurse', 'admin'),
  upload.single('report'),
  body('patientId').isMongoId().withMessage('Valid patient ID is required'),
  body('reportType').isIn(['blood_test', 'xray', 'mri', 'ct_scan', 'ultrasound', 'ecg', 'other']).withMessage('Valid report type is required'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Valid priority is required'),
  body('tags').optional().isArray().withMessage('Tags must be an array')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Check if patient exists
    const patient = await Patient.findById(req.body.patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Generate unique report ID
    const reportId = `RPT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Create health report
    const healthReport = new HealthReport({
      reportId,
      patient: req.body.patientId,
      uploadedBy: req.user._id,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      reportType: req.body.reportType,
      priority: req.body.priority || 'medium',
      tags: req.body.tags || [],
      status: 'uploaded'
    });

    await healthReport.save();

    // Populate patient and user info
    await healthReport.populate('patient', 'patientId firstName lastName');
    await healthReport.populate('uploadedBy', 'firstName lastName email');

    res.status(201).json({
      message: 'Health report uploaded successfully',
      report: healthReport
    });
  } catch (error) {
    console.error('Upload report error:', error);
    res.status(500).json({ message: 'Server error while uploading report' });
  }
});

// @route   POST /api/health-reports/:id/analyze
// @desc    Trigger AI analysis for a health report
// @access  Private (Doctors, Nurses, Admin)
router.post('/:id/analyze', [
  auth,
  authorize('doctor', 'nurse', 'admin')
], async (req, res) => {
  try {
    const report = await HealthReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Health report not found' });
    }

    if (report.status === 'analyzed') {
      return res.status(400).json({ message: 'Report has already been analyzed' });
    }

    // Update status to processing
    report.status = 'processing';
    await report.save();

    // Simulate AI analysis (in a real app, this would call an AI service)
    setTimeout(async () => {
      try {
        // Generate mock AI analysis
        const aiAnalysis = {
          summary: `AI analysis completed for ${report.reportType} report. Analysis shows normal parameters with minor variations.`,
          findings: [
            'Normal cardiac function detected',
            'No significant abnormalities found',
            'Minor variations within normal range'
          ],
          recommendations: [
            'Continue current medication regimen',
            'Schedule follow-up in 3 months',
            'Maintain healthy lifestyle habits'
          ],
          riskFactors: 'Low risk profile detected',
          confidence: 85,
          analysisDate: new Date(),
          modelVersion: '1.0.0'
        };

        report.aiAnalysis = aiAnalysis;
        report.status = 'analyzed';
        await report.save();

        console.log(`AI analysis completed for report ${report.reportId}`);
      } catch (error) {
        console.error('AI analysis error:', error);
        report.status = 'error';
        await report.save();
      }
    }, 5000); // Simulate 5 second processing time

    res.json({
      message: 'AI analysis started successfully',
      reportId: report.reportId,
      estimatedTime: '5 seconds'
    });
  } catch (error) {
    console.error('Start analysis error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Health report not found' });
    }
    res.status(500).json({ message: 'Server error while starting analysis' });
  }
});

// @route   POST /api/health-reports/:id/notes
// @desc    Add medical note to health report
// @access  Private (Doctors, Nurses, Admin)
router.post('/:id/notes', [
  auth,
  authorize('doctor', 'nurse', 'admin'),
  body('content').trim().notEmpty().withMessage('Note content is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const report = await HealthReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Health report not found' });
    }

    const note = {
      content: req.body.content,
      author: req.user._id,
      timestamp: new Date()
    };

    report.medicalNotes.push(note);
    await report.save();

    // Populate author info for response
    await report.populate('medicalNotes.author', 'firstName lastName');

    res.status(201).json({
      message: 'Medical note added successfully',
      note: report.medicalNotes[report.medicalNotes.length - 1]
    });
  } catch (error) {
    console.error('Add note error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Health report not found' });
    }
    res.status(500).json({ message: 'Server error while adding note' });
  }
});

// @route   DELETE /api/health-reports/:id
// @desc    Delete health report (admin only)
// @access  Private (Admin only)
router.delete('/:id', [auth, authorize('admin')], async (req, res) => {
  try {
    const report = await HealthReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Health report not found' });
    }

    // Delete file from filesystem
    if (fs.existsSync(report.filePath)) {
      fs.unlinkSync(report.filePath);
    }

    await HealthReport.findByIdAndDelete(req.params.id);

    res.json({ message: 'Health report deleted successfully' });
  } catch (error) {
    console.error('Delete report error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Health report not found' });
    }
    res.status(500).json({ message: 'Server error while deleting report' });
  }
});

module.exports = router;
