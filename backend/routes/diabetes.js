const express = require('express');
const { body, validationResult, query } = require('express-validator');
const DiabetesData = require('../models/DiabetesData');
const Patient = require('../models/Patient');
const { auth, authorize } = require('../middleware/auth');
const { spawn } = require('child_process');
const path = require('path');

const router = express.Router();

// @route   GET /api/diabetes
// @desc    Get all diabetes data with pagination and filters
// @access  Private
router.get('/', auth, [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('patient').optional().isMongoId().withMessage('Invalid patient ID'),
  query('prediction').optional().isIn(['low_risk', 'moderate_risk', 'high_risk', 'diabetic']),
  query('status').optional().isIn(['active', 'archived', 'deleted']),
  query('dateFrom').optional().isISO8601().withMessage('Invalid date format'),
  query('dateTo').optional().isISO8601().withMessage('Invalid date format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = { status: { $ne: 'deleted' } };
    
    if (req.query.patient) filter.patient = req.query.patient;
    if (req.query.prediction) filter['aiAnalysis.prediction'] = req.query.prediction;
    if (req.query.status) filter.status = req.query.status;
    
    if (req.query.dateFrom || req.query.dateTo) {
      filter.date = {};
      if (req.query.dateFrom) filter.date.$gte = new Date(req.query.dateFrom);
      if (req.query.dateTo) filter.date.$lte = new Date(req.query.dateTo);
    }

    const diabetesData = await DiabetesData.find(filter)
      .populate('patient', 'firstName lastName patientId')
      .populate('recordedBy', 'firstName lastName')
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);

    const total = await DiabetesData.countDocuments(filter);

    res.json({
      data: diabetesData,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching diabetes data:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/diabetes/:id
// @desc    Get diabetes data by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const diabetesData = await DiabetesData.findById(req.params.id)
      .populate('patient', 'firstName lastName patientId dateOfBirth gender')
      .populate('recordedBy', 'firstName lastName');

    if (!diabetesData) {
      return res.status(404).json({ message: 'Diabetes data not found' });
    }

    res.json(diabetesData);
  } catch (error) {
    console.error('Error fetching diabetes data:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/diabetes
// @desc    Create new diabetes data entry
// @access  Private (Doctors, Nurses, Admin)
router.post('/', [
  auth,
  authorize('doctor', 'nurse', 'admin'),
  body('patient').isMongoId().withMessage('Valid patient ID is required'),
  body('bloodGlucose.fasting.value').optional().isFloat({ min: 0, max: 1000 }),
  body('bloodGlucose.postprandial.value').optional().isFloat({ min: 0, max: 1000 }),
  body('hba1c.value').optional().isFloat({ min: 0, max: 20 }),
  body('insulinLevel.value').optional().isFloat({ min: 0, max: 1000 }),
  body('cPeptide.value').optional().isFloat({ min: 0, max: 100 }),
  body('symptoms').optional().isArray(),
  body('riskFactors').optional().isArray(),
  body('medications').optional().isArray(),
  body('lifestyle.diet').optional().isIn(['diabetic_diet', 'low_carb', 'mediterranean', 'regular', 'other']),
  body('lifestyle.exercise.frequency').optional().isIn(['never', 'rarely', '1_2_times_week', '3_4_times_week', 'daily']),
  body('lifestyle.smoking').optional().isIn(['never', 'former', 'current']),
  body('lifestyle.alcohol').optional().isIn(['never', 'rarely', 'moderate', 'heavy'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Verify patient exists
    const patient = await Patient.findById(req.body.patient);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const diabetesData = new DiabetesData({
      ...req.body,
      recordedBy: req.user._id
    });

    await diabetesData.save();

    // Populate references for response
    await diabetesData.populate('patient', 'firstName lastName patientId');
    await diabetesData.populate('recordedBy', 'firstName lastName');

    res.status(201).json({
      message: 'Diabetes data created successfully',
      data: diabetesData
    });
  } catch (error) {
    console.error('Error creating diabetes data:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/diabetes/:id
// @desc    Update diabetes data
// @access  Private (Doctors, Nurses, Admin)
router.put('/:id', [
  auth,
  authorize('doctor', 'nurse', 'admin'),
  body('bloodGlucose.fasting.value').optional().isFloat({ min: 0, max: 1000 }),
  body('bloodGlucose.postprandial.value').optional().isFloat({ min: 0, max: 1000 }),
  body('hba1c.value').optional().isFloat({ min: 0, max: 20 }),
  body('insulinLevel.value').optional().isFloat({ min: 0, max: 1000 }),
  body('cPeptide.value').optional().isFloat({ min: 0, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const diabetesData = await DiabetesData.findById(req.params.id);
    if (!diabetesData) {
      return res.status(404).json({ message: 'Diabetes data not found' });
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        diabetesData[key] = req.body[key];
      }
    });

    await diabetesData.save();

    // Populate references for response
    await diabetesData.populate('patient', 'firstName lastName patientId');
    await diabetesData.populate('recordedBy', 'firstName lastName');

    res.json({
      message: 'Diabetes data updated successfully',
      data: diabetesData
    });
  } catch (error) {
    console.error('Error updating diabetes data:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/diabetes/:id/analyze
// @desc    Trigger AI analysis for diabetes data
// @access  Private (Doctors, Nurses, Admin)
router.post('/:id/analyze', [auth, authorize('doctor', 'nurse', 'admin')], async (req, res) => {
  try {
    const diabetesData = await DiabetesData.findById(req.params.id)
      .populate('patient', 'age bmi');

    if (!diabetesData) {
      return res.status(404).json({ message: 'Diabetes data not found' });
    }

    // Simulate AI analysis (in production, this would call a real ML model)
    const analysis = await performAIAnalysis(diabetesData);
    
    // Update the diabetes data with AI analysis results
    diabetesData.aiAnalysis = analysis;
    await diabetesData.save();

    res.json({
      message: 'AI analysis completed successfully',
      analysis: analysis
    });
  } catch (error) {
    console.error('Error performing AI analysis:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/diabetes/:id/notes
// @desc    Add note to diabetes data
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

    const diabetesData = await DiabetesData.findById(req.params.id);
    if (!diabetesData) {
      return res.status(404).json({ message: 'Diabetes data not found' });
    }

    diabetesData.notes.push({
      content: req.body.content,
      author: req.user._id
    });

    await diabetesData.save();

    // Populate the new note's author
    await diabetesData.populate('notes.author', 'firstName lastName');

    res.json({
      message: 'Note added successfully',
      note: diabetesData.notes[diabetesData.notes.length - 1]
    });
  } catch (error) {
    console.error('Error adding note:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/diabetes/check-dataset
// @desc    Check and analyze the diabetes dataset
// @access  Private (Doctors, Nurses, Admin)
router.post('/check-dataset', [auth, authorize('doctor', 'nurse', 'admin')], async (req, res) => {
  try {
    const pythonScript = path.join(__dirname, '..', 'accuracy.py');
    
    // Run the Python script to analyze the dataset
    const pythonProcess = spawn('python', [pythonScript]);
    
    let output = '';
    let errorOutput = '';

    pythonProcess.stdout.on('data', (data) => {
      output += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        console.error('Python script error:', errorOutput);
        return res.status(500).json({ 
          message: 'Error analyzing dataset',
          error: errorOutput 
        });
      }

      res.json({
        message: 'Dataset analysis completed successfully',
        output: output,
        analysis: parseAnalysisOutput(output)
      });
    });

    pythonProcess.on('error', (error) => {
      console.error('Failed to start Python process:', error);
      res.status(500).json({ 
        message: 'Failed to start analysis process',
        error: error.message 
      });
    });

  } catch (error) {
    console.error('Error checking dataset:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/diabetes/statistics/summary
// @desc    Get diabetes statistics summary
// @access  Private
router.get('/statistics/summary', auth, async (req, res) => {
  try {
    const stats = await DiabetesData.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: null,
          totalRecords: { $sum: 1 },
          avgFastingGlucose: { $avg: '$bloodGlucose.fasting.value' },
          avgHbA1c: { $avg: '$hba1c.value' },
          highRiskCount: {
            $sum: {
              $cond: [
                { $eq: ['$aiAnalysis.prediction', 'high_risk'] },
                1,
                0
              ]
            }
          },
          diabeticCount: {
            $sum: {
              $cond: [
                { $eq: ['$aiAnalysis.prediction', 'diabetic'] },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    const predictionDistribution = await DiabetesData.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: '$aiAnalysis.prediction',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      summary: stats[0] || {},
      predictionDistribution,
      lastUpdated: new Date()
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/diabetes/:id
// @desc    Delete diabetes data (soft delete)
// @access  Private (Admin only)
router.delete('/:id', [auth, authorize('admin')], async (req, res) => {
  try {
    const diabetesData = await DiabetesData.findById(req.params.id);
    if (!diabetesData) {
      return res.status(404).json({ message: 'Diabetes data not found' });
    }

    diabetesData.status = 'deleted';
    await diabetesData.save();

    res.json({ message: 'Diabetes data deleted successfully' });
  } catch (error) {
    console.error('Error deleting diabetes data:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to perform AI analysis
async function performAIAnalysis(diabetesData) {
  // This is a simplified analysis - in production, you'd use a real ML model
  let riskScore = 0;
  let prediction = 'low_risk';
  let confidence = 0.8;
  let recommendations = [];

  // Blood glucose analysis
  if (diabetesData.bloodGlucose.fasting.value) {
    if (diabetesData.bloodGlucose.fasting.value >= 126) {
      riskScore += 40;
      recommendations.push('Fasting glucose indicates diabetes. Consider immediate medical intervention.');
    } else if (diabetesData.bloodGlucose.fasting.value >= 100) {
      riskScore += 20;
      recommendations.push('Fasting glucose indicates prediabetes. Monitor closely and consider lifestyle changes.');
    }
  }

  // HbA1c analysis
  if (diabetesData.hba1c.value) {
    if (diabetesData.hba1c.value >= 6.5) {
      riskScore += 40;
      recommendations.push('HbA1c indicates diabetes. Consider medication and lifestyle changes.');
    } else if (diabetesData.hba1c.value >= 5.7) {
      riskScore += 20;
      recommendations.push('HbA1c indicates prediabetes. Monitor regularly.');
    }
  }

  // Age and BMI risk factors
  if (diabetesData.patient && diabetesData.patient.age > 45) {
    riskScore += 10;
  }
  if (diabetesData.patient && diabetesData.patient.bmi > 30) {
    riskScore += 10;
  }

  // Family history risk
  if (diabetesData.riskFactors && diabetesData.riskFactors.includes('family_history')) {
    riskScore += 15;
  }

  // Determine prediction based on risk score
  if (riskScore >= 60) {
    prediction = 'diabetic';
    confidence = 0.9;
  } else if (riskScore >= 40) {
    prediction = 'high_risk';
    confidence = 0.85;
  } else if (riskScore >= 20) {
    prediction = 'moderate_risk';
    confidence = 0.8;
  }

  // Add general recommendations
  if (riskScore > 0) {
    recommendations.push('Regular monitoring of blood glucose levels recommended.');
    recommendations.push('Maintain healthy diet and exercise routine.');
    recommendations.push('Schedule regular check-ups with healthcare provider.');
  }

  return {
    prediction,
    confidence,
    riskScore: Math.min(riskScore, 100),
    recommendations,
    analysisDate: new Date(),
    modelVersion: '1.0.0'
  };
}

// Helper function to parse Python script output
function parseAnalysisOutput(output) {
  try {
    const lines = output.split('\n');
    const analysis = {
      accuracy: null,
      classificationReport: '',
      confusionMatrix: '',
      featureImportance: [],
      datasetInfo: {}
    };

    for (const line of lines) {
      if (line.includes('Accuracy:')) {
        const match = line.match(/Accuracy:\s*([\d.]+)/);
        if (match) analysis.accuracy = parseFloat(match[1]);
      }
      if (line.includes('Classification Report:')) {
        analysis.classificationReport = line;
      }
      if (line.includes('Confusion Matrix:')) {
        analysis.confusionMatrix = line;
      }
      if (line.includes('Dataset loaded successfully')) {
        const shapeMatch = line.match(/Shape:\s*\((\d+),\s*(\d+)\)/);
        if (shapeMatch) {
          analysis.datasetInfo.records = parseInt(shapeMatch[1]);
          analysis.datasetInfo.features = parseInt(shapeMatch[2]);
        }
      }
    }

    return analysis;
  } catch (error) {
    console.error('Error parsing analysis output:', error);
    return { error: 'Failed to parse analysis output' };
  }
}

module.exports = router;
