const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    opportunity_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Opportunity',
        required: true
    },
    volunteer_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected'],
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Ensure one application per volunteer per opportunity
applicationSchema.index({ opportunity_id: 1, volunteer_id: 1 }, { unique: true });

// Index for query performance
applicationSchema.index({ status: 1 });
applicationSchema.index({ opportunity_id: 1 });

module.exports = mongoose.model('Application', applicationSchema);