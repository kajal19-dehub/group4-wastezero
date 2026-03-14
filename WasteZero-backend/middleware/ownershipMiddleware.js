const Opportunity = require('../models/Opportunity');

const checkOpportunityOwnership = async (req, res, next) => {
    try {
        const opportunity = await Opportunity.findById(req.params.id);
        
        if (!opportunity) {
            return res.status(404).json({
                success: false,
                message: 'Opportunity not found'
            });
        }

        // Check if user is the creator
        if (opportunity.ngo_id.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You do not have permission to modify this opportunity'
            });
        }

        req.opportunity = opportunity;
        next();
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Error checking ownership'
        });
    }
};

module.exports = { checkOpportunityOwnership };