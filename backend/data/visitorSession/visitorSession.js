
const mongoose = require('mongoose');

const visitorSessionSchema = new mongoose.Schema({
    token: {
        type: String,
        required: true,
        unique: true
    },

    route: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Route'
    },

    visitedPoints: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PointOfInterest'
    }],

    routeCompleted: {
        type: Boolean,
        default: false
    },

    routeCompletedAt: {
        type: Date
    },

    answeredChallenges: [{
        challenge: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Challenge',
            required: true
        },
        answer: {
            type: Number,
            required: true
        },
        correct: {
            type: Boolean,
            required: true
        },
        score: {
            type: Number,
            default: 0
        },
        date: {
            type: Date,
            default: Date.now
        }
    }],

    totalScore: {
        type: Number,
        default: 0
    },

    badges: [{
        route: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Route'
        },
        date: {
            type: Date,
            default: Date.now
        }
    }]
});

module.exports = mongoose.model('VisitorSession', visitorSessionSchema);
