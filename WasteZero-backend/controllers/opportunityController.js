const Opportunity = require('../models/Opportunity');
const { validationResult } = require('express-validator');

// @desc    Create opportunity
// @route   POST /api/opportunities
// @access  Private (Admin only)
const createOpportunity = async (req, res) => {
    try {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { title, description, requiredSkills, duration, location, status } = req.body;

        const opportunity = await Opportunity.create({
            title,
            description,
            requiredSkills,
            duration,
            location,
            status: status || 'open',
            ngo_id: req.user._id
        });

        res.status(201).json({
            success: true,
            data: opportunity
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get all opportunities (for volunteers)
// @route   GET /api/opportunities
// @access  Private
const getOpportunities = async (req, res) => {
    try {
        const { location, skills, page = 1, limit = 10 } = req.query;
        
        // Build query
        let query = {
            status: 'open',
            isDeleted: false
        };

        // Add filters
        if (location) {
            query.location = { $regex: location, $options: 'i' };
        }

        if (skills) {
            const skillsArray = skills.split(',');
            query.requiredSkills = { $in: skillsArray };
        }

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const opportunities = await Opportunity.find(query)
            .populate('ngo_id', 'name email location')
            .skip(skip)
            .limit(parseInt(limit))
            .sort('-createdAt');

        const total = await Opportunity.countDocuments(query);

        res.json({
            success: true,
            data: opportunities,
            page: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit)),
            total
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get all opportunities (for admin - includes closed)
// @route   GET /api/opportunities/admin/all
// @access  Private (Admin only)
const getAllOpportunitiesAdmin = async (req, res) => {
    try {
        const opportunities = await Opportunity.find({ 
            ngo_id: req.user._id,
            isDeleted: false 
        }).populate('ngo_id', 'name email');

        res.json({
            success: true,
            data: opportunities
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Get single opportunity
// @route   GET /api/opportunities/:id
// @access  Private
const getOpportunityById = async (req, res) => {
    try {
        const opportunity = await Opportunity.findOne({
            _id: req.params.id,
            isDeleted: false
        }).populate('ngo_id', 'name email location');

        if (!opportunity) {
            return res.status(404).json({
                success: false,
                message: 'Opportunity not found'
            });
        }

        res.json({
            success: true,
            data: opportunity
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Update opportunity
// @route   PUT /api/opportunities/:id
// @access  Private (Admin only - creator)
const updateOpportunity = async (req, res) => {
    try {
        const { title, description, requiredSkills, duration, location, status } = req.body;

        // Build update object
        const updateFields = {};
        if (title) updateFields.title = title;
        if (description) updateFields.description = description;
        if (requiredSkills) updateFields.requiredSkills = requiredSkills;
        if (duration) updateFields.duration = duration;
        if (location) updateFields.location = location;
        if (status) updateFields.status = status;
        updateFields.updatedAt = Date.now();

        const opportunity = await Opportunity.findByIdAndUpdate(
            req.params.id,
            updateFields,
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            data: opportunity
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Soft delete opportunity
// @route   DELETE /api/opportunities/:id
// @access  Private (Admin only - creator)
const deleteOpportunity = async (req, res) => {
    try {
        await Opportunity.findByIdAndUpdate(req.params.id, {
            isDeleted: true,
            updatedAt: Date.now()
        });

        res.json({
            success: true,
            message: 'Opportunity deleted successfully'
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
    createOpportunity,
    getOpportunities,
    getAllOpportunitiesAdmin,
    getOpportunityById,
    updateOpportunity,
    deleteOpportunity
};