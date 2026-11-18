const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: null
        },

        startDate: {
            type: Date,
            default: null
        },

        dueDate: {
            type: Date,
            default: null
        },
        fileUrl: {
            type: String,
            default: null
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            // ref: 'Trainer',
            required: true
        }
    },
    {
        timestamps: true
    }
);


const studentAssignmentSchema = new mongoose.Schema(
    {
        assignmentId: {
            type: mongoose.Schema.Types.ObjectId,
            // ref: 'Assignment',
            required: true,
            index: true
        },

        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            // ref: 'Student',
            required: true,
            index: true
        },
        batchId: {
            type: mongoose.Schema.Types.ObjectId,
            // ref: 'Student',
            required: true,
            index: true
        },

        submissionDate: {
            type: Date,
            default: null
        },

        grade: {
            type: String,
            default: null
        },

        feedback: {
            type: String,
            default: null
        },

        fileUrl: {
            type: String,
            default: null
        },

        status: {
            type: String,
            enum: ['pending', 'submitted', 'graded', 'late'],
            default: 'pending'
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate records for the same student and assignment.
studentAssignmentSchema.index(
    { assignmentId: 1, studentId: 1 },
    { unique: true }
);



module.exports = {
    AssignmentModel: (connection) => {
        return connection.model('Assignment', assignmentSchema)
    },
    StudentAssignmentModel: (connection) => {
        return connection.model('StudentAssignmentt', studentAssignmentSchema)
    },
}