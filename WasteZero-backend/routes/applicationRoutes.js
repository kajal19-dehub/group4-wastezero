const express = require('express');
const router = express.Router();
const {
    createApplication,
    getMyApplications,
    getAdminApplications,
    updateApplicationStatus
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Volunteer routes
router.post('/', protect, authorize('volunteer'), createApplication);
router.get('/my-applications', protect, authorize('volunteer'), getMyApplications);

// Admin routes
router.get('/admin', protect, authorize('admin'), getAdminApplications);
router.put('/:id', protect, authorize('admin'), updateApplicationStatus);

module.exports = router;