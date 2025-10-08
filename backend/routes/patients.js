const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Patient = require('../models/Patient');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/patients
// @desc    Get all patients with pagination and search
// @access  Private
router.get('/', auth, [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().trim(),
  query('status').optional().isIn(['active', 'inactive', 'discharged']),
  query('gender').optional().isIn(['male', 'female', 'other'])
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
    
    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }
    
    if (req.query.status) {
      query.status = req.query.status;
    }
    
    if (req.query.gender) {
      query.gender = req.query.gender;
    }

    // Execute query with pagination
    const patients = await Patient.find(query)
      .populate('assignedDoctor', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Get total count
    const total = await Patient.countDocuments(query);

    res.json({
      patients,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPatients: total,
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({ message: 'Server error while fetching patients' });
  }
});

// @route   GET /api/patients/:id
// @desc    Get patient by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('assignedDoctor', 'firstName lastName email role')
      .populate('notes.author', 'firstName lastName');

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json({ patient });
  } catch (error) {
    console.error('Get patient error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.status(500).json({ message: 'Server error while fetching patient' });
  }
});

// @route   POST /api/patients
// @desc    Create a new patient
// @access  Private (Doctors, Nurses, Admin)
router.post('/', [
  auth,
  authorize('doctor', 'nurse', 'admin'),
  body('patientId').trim().notEmpty().withMessage('Patient ID is required'),
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('dateOfBirth').isISO8601().withMessage('Valid date of birth is required'),
  body('gender').isIn(['male', 'female', 'other']).withMessage('Valid gender is required'),
  body('contactInfo.phone').optional().trim(),
  body('contactInfo.email').optional().isEmail().withMessage('Valid email is required'),
  body('emergencyContact.name').optional().trim(),
  body('emergencyContact.relationship').optional().trim(),
  body('emergencyContact.phone').optional().trim(),
  body('emergencyContact.email').optional().isEmail().withMessage('Valid email is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Allow duplicate patient IDs as requested; no pre-check for existing IDs

    const patient = new Patient({
      ...req.body,
      assignedDoctor: req.body.assignedDoctor || req.user._id
    });

    await patient.save();

    res.status(201).json({
      message: 'Patient created successfully',
      patient
    });
  } catch (error) {
    console.error('Create patient error:', error);
    res.status(500).json({ message: 'Server error while creating patient' });
  }
});

// @route   PUT /api/patients/:id
// @desc    Update patient
// @access  Private (Doctors, Nurses, Admin)
router.put('/:id', [
  auth,
  authorize('doctor', 'nurse', 'admin'),
  body('firstName').optional().trim().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().trim().notEmpty().withMessage('Last name cannot be empty'),
  body('dateOfBirth').optional().isISO8601().withMessage('Valid date of birth is required'),
  body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Valid gender is required'),
  body('contactInfo.phone').optional().trim(),
  body('contactInfo.email').optional().isEmail().withMessage('Valid email is required'),
  body('status').optional().isIn(['active', 'inactive', 'discharged']).withMessage('Valid status is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Update patient
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        patient[key] = req.body[key];
      }
    });

    await patient.save();

    res.json({
      message: 'Patient updated successfully',
      patient
    });
  } catch (error) {
    console.error('Update patient error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.status(500).json({ message: 'Server error while updating patient' });
  }
});

// @route   DELETE /api/patients/:id
// @desc    Delete patient (soft delete by setting status to inactive)
// @access  Private (Admin only)
router.delete('/:id', [auth, authorize('admin')], async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Soft delete - set status to inactive
    patient.status = 'inactive';
    await patient.save();

    res.json({ message: 'Patient deactivated successfully' });
  } catch (error) {
    console.error('Delete patient error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.status(500).json({ message: 'Server error while deactivating patient' });
  }
});

// @route   POST /api/patients/:id/notes
// @desc    Add note to patient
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

    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const note = {
      content: req.body.content,
      author: req.user._id,
      timestamp: new Date()
    };

    patient.notes.push(note);
    await patient.save();

    // Populate author info for response
    await patient.populate('notes.author', 'firstName lastName');

    res.status(201).json({
      message: 'Note added successfully',
      note: patient.notes[patient.notes.length - 1]
    });
  } catch (error) {
    console.error('Add note error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.status(500).json({ message: 'Server error while adding note' });
  }
});

module.exports = router;
