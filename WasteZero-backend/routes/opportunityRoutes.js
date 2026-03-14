const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
    createOpportunity,
    getOpportunities,
    getAllOpportunitiesAdmin,
    getOpportunityById,
    updateOpportunity,
    deleteOpportunity
} = require('../controllers/opportunityController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { checkOpportunityOwnership } = require('../middleware/ownershipMiddleware');

// Validation rules
const opportunityValidation = [
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('requiredSkills').isArray().withMessage('Required skills must be an array'),
    body('duration').notEmpty().withMessage('Duration is required'),
    body('location').notEmpty().withMessage('Location is required')
];

// Routes
router.route('/')
    .post(protect, authorize('admin'), opportunityValidation, createOpportunity)
    .get(protect, getOpportunities);

router.get('/admin/all', protect, authorize('admin'), getAllOpportunitiesAdmin);

router.route('/:id')
    .get(protect, getOpportunityById)
    .put(protect, authorize('admin'), checkOpportunityOwnership, opportunityValidation, updateOpportunity)
    .delete(protect, authorize('admin'), checkOpportunityOwnership, deleteOpportunity);

module.exports = router;