const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Description is required']
    },
    requiredSkills: [{
        type: String,
        required: true
    }],
    duration: {
        type: String,
        required: [true, 'Duration is required']
    },
    location: {
        type: String,
        required: [true, 'Location is required']
    },
    status: {
        type: String,
        enum: ['open', 'closed', 'in-progress'],
        default: 'open'
    },
    ngo_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update timestamp on save
opportunitySchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Index for better query performance
opportunitySchema.index({ status: 1, isDeleted: 1 });
opportunitySchema.index({ location: 1 });
opportunitySchema.index({ requiredSkills: 1 });

module.exports = mongoose.model('Opportunity', opportunitySchema);