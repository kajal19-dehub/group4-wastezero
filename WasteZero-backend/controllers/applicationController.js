const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');

// @desc    Apply for opportunity
// @route   POST /api/applications
// @access  Private (Volunteer only)
const createApplication = async (req, res) => {
    try {
        const { opportunity_id } = req.body;

        // Check if opportunity exists and is open
        const opportunity = await Opportunity.findOne({
            _id: opportunity_id,
            status: 'open',
            isDeleted: false
        });

        if (!opportunity) {
            return res.status(400).json({
                success: false,
                message: 'Opportunity not available for application'
            });
        }

        // Check if already applied
        const existingApplication = await Application.findOne({
            opportunity_id,
            volunteer_id: req.user._id
        });

        if (existingApplication) {
            return res.status(400).json({
                success: false,
                message: 'You have already applied for this opportunity'
            });
        }

        // Create application
        const application = await Application.create({
            opportunity_id,
            volunteer_id: req.user._id,
            status: 'pending'
        });

        res.status(201).json({
            success: true,
            data: application
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get volunteer's applications
// @route   GET /api/applications/my-applications
// @access  Private (Volunteer only)
const getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({
            volunteer_id: req.user._id
        }).populate({
            path: 'opportunity_id',
            match: { isDeleted: false },
            populate: {
                path: 'ngo_id',
                select: 'name email location'
            }
        });

        // Filter out applications where opportunity is deleted
        const validApplications = applications.filter(app => app.opportunity_id !== null);

        res.json({
            success: true,
            data: validApplications
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get applications for admin's opportunities
// @route   GET /api/applications/admin
// @access  Private (Admin only)
const getAdminApplications = async (req, res) => {
    try {
        // Find all opportunities created by this admin
        const opportunities = await Opportunity.find({
            ngo_id: req.user._id,
            isDeleted: false
        }).select('_id');

        const opportunityIds = opportunities.map(opp => opp._id);

        // Get applications for these opportunities
        const applications = await Application.find({
            opportunity_id: { $in: opportunityIds }
        })
        .populate('volunteer_id', 'name email location')
        .populate({
            path: 'opportunity_id',
            select: 'title location duration'
        });

        res.json({
            success: true,
            data: applications
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Update application status
// @route   PUT /api/applications/:id
// @access  Private (Admin only - opportunity owner)
const updateApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['accepted', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        const application = await Application.findById(req.params.id)
            .populate('opportunity_id');

        if (!application) {
            return res.status(404).json({
                success: false,
                message: 'Application not found'
            });
        }

        // Check if admin owns the opportunity
        if (application.opportunity_id.ngo_id.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to manage this application'
            });
        }

        application.status = status;
        await application.save();

        // If application is accepted, optionally update opportunity status
        if (status === 'accepted') {
            await Opportunity.findByIdAndUpdate(application.opportunity_id._id, {
                status: 'in-progress'
            });
        }

        res.json({
            success: true,
            data: application
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

module.exports = {
    createApplication,
    getMyApplications,
    getAdminApplications,
    updateApplicationStatus
};