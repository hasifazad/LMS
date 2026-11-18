
const { default: mongoose } = require('mongoose');
const {
    AssignmentModel,
    StudentAssignmentModel
} = require('../models/assignment.model');

// const connection = require('../config/database');

// const Assignment = AssignmentModel(connection);
// const StudentAssignment = StudentAssignmentModel(connection);

// Create assignment
const createAssignment = async (db, data) => {
    const assignment = await AssignmentModel(db).create(data);
    return assignment;
};

// Get all assignments with pagination
const getAllAssignments = async (db, {
    page = 1,
    limit = 10,
    createdBy
} = {}) => {
    const filter = {};

    console.log(page, limit, createdBy);


    if (createdBy) {
        filter.createdBy = createdBy;
    }

    const skip = (page - 1) * limit;

    const [assignments, total] = await Promise.all([
        AssignmentModel(db).find(filter)
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        AssignmentModel(db).countDocuments(filter)
    ]);

    return {
        assignments,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};

// Get assignment by ID
const getAssignmentById = async (db, id) => {
    return AssignmentModel(db).findById(id)
        .populate('createdBy', 'name email')
        .lean();
};

// Update assignment
const updateAssignment = async (db, id, data) => {
    return AssignmentModel(db).findByIdAndUpdate(
        id,
        { $set: data },
        {
            new: true,
            runValidators: true
        }
    )
        .populate('createdBy', 'name email')
        .lean();
};

// Delete assignment and its student records
const deleteAssignment = async (db, id) => {
    const assignment = await AssignmentModel(db).findById(id);

    if (!assignment) {
        return null;
    }

    console.log(assignment);


    await StudentAssignmentModel(db).deleteMany({
        assignmentId: assignment._id
    });

    await assignment.deleteOne();

    return assignment;
};



const BatchModel = require('../models/batch.model');

// Assign to individual students
const assignStudents = async (db, assignmentId, studentIds) => {
    const Assignment = AssignmentModel(db);
    const StudentAssignment = StudentAssignmentModel(db);
    const Student = db.models.Student;

    if (!Student) {
        throw new Error('Student model is not registered on this connection');
    }

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
        throw new Error('Assignment not found');
    }

    const students = await Student.find({
        _id: { $in: studentIds }
    }).select('_id');

    if (students.length !== new Set(studentIds.map(String)).size) {
        throw new Error('One or more students were not found');
    }

    const operations = students.map(student => ({
        updateOne: {
            filter: {
                assignmentId,
                studentId: student._id
            },
            update: {
                $setOnInsert: {
                    assignmentId,
                    studentId: student._id,
                    assignedVia: 'individual',
                    batchId: null
                }
            },
            upsert: true
        }
    }));

    if (operations.length) {
        await StudentAssignment.bulkWrite(operations);
    }

    return {
        assignedCount: students.length
    };
};


// Assign to an entire batch
const assignBatch = async (db, assignmentId, batchId) => {
    const Assignment = AssignmentModel(db);
    const StudentAssignment = StudentAssignmentModel(db);
    const Batch = BatchModel(db);
    const Student = db.models.Student;

    if (!Student) {
        throw new Error('Student model is not registered on this connection');
    }

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
        throw new Error('Assignment not found');
    }

    const batch = await Batch.findById(batchId);

    if (!batch) {
        throw new Error('Batch not found');
    }




    // Student.batch is the source of truth
    const students = await Student.find({
        batch: batchId,
        status: 'active'
    }).select('_id');

    console.log(students);


    const operations = batch.students.map(student => ({
        updateOne: {
            filter: {
                assignmentId,
                studentId: student._id
            },
            update: {
                $setOnInsert: {
                    assignmentId,
                    studentId: student._id,
                    batchId,
                    assignedVia: 'batch'
                }
            },
            upsert: true
        }
    }));

    console.log(operations);


    if (operations.length) {
        await StudentAssignment.bulkWrite(operations);
    }

    return {
        batchId,
        batchName: batch.batchName,
        assignedCount: students.length
    };
};


// Get assigned students
const getAssignedStudents = async (db, assignmentId) => {
    return StudentAssignmentModel(db)
        .find({ assignmentId })
        .populate('studentId', 'firstName lastName email enrollmentNumber profilePicture')
        .populate('batchId', 'batchName batchCode')
        .sort({ createdAt: -1 })
        .lean();
};


// Get assignment statistics
const getAssignmentStats = async (db, assignmentId) => {
    const records = await StudentAssignmentModel(db).aggregate([
        {
            $match: {
                assignmentId: new mongoose.Types.ObjectId(assignmentId)
            }
        },
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 }
            }
        }
    ]);

    const stats = {
        assigned: 0,
        pending: 0,
        submitted: 0,
        graded: 0,
        late: 0
    };

    records.forEach(record => {
        stats[record._id] = record.count;
        stats.assigned += record.count;
    });

    return stats;
};





const createError = (message, statusCode = 500) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Get all assignments assigned to a particular student
const getStudentAssignments = async (db, studentId) => {
    const StudentAssignment = StudentAssignmentModel(db);

    const assignments = await StudentAssignment.aggregate([
        {
            $match: {
                studentId: new mongoose.Types.ObjectId(studentId)
            }
        },
        {
            $lookup: {
                from: "assignments",
                localField: "assignmentId",
                foreignField: "_id",
                as: "assignment"
            }
        },
        {
            $unwind: {
                path: "$assignment",
                preserveNullAndEmptyArrays: false
            }
        },
        {
            $sort: {
                createdAt: -1
            }
        },
        {
            $project: {
                _id: 1,
                studentId: 1,
                assignmentId: "$assignment",
                submissionDate: 1,
                grade: 1,
                feedback: 1,
                fileUrl: 1,
                status: 1,
                assignedVia: 1,
                batchId: 1,
                createdAt: 1,
                updatedAt: 1
            }
        }
    ]);

    return assignments;
};

// Get one assignment belonging to a particular student
const getSingleStudentAssignment = async (
    db,
    studentId,
    studentAssignmentId
) => {
    const StudentAssignment = StudentAssignmentModel(db);

    const studentAssignment = await StudentAssignment.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(studentAssignmentId),
                studentId: new mongoose.Types.ObjectId(studentId)
            }
        },
        {
            $lookup: {
                from: "assignments",
                localField: "assignmentId",
                foreignField: "_id",
                as: "assignment"
            }
        },
        {
            $unwind: {
                path: "$assignment",
                preserveNullAndEmptyArrays: false
            }
        },
        {
            $project: {
                _id: 1,
                studentId: 1,
                assignmentId: {
                    _id: "$assignment._id",
                    title: "$assignment.title",
                    description: "$assignment.description",
                    startDate: "$assignment.startDate",
                    dueDate: "$assignment.dueDate",
                    fileUrl: "$assignment.fileUrl",
                    createdAt: "$assignment.createdAt"
                },
                submissionDate: 1,
                grade: 1,
                feedback: 1,
                fileUrl: 1,
                status: 1,
                assignedVia: 1,
                batchId: 1,
                createdAt: 1,
                updatedAt: 1
            }
        }
    ]);

    if (!studentAssignment.length) {
        throw createError(
            "Assignment not found for this student",
            404
        );
    }

    return studentAssignment[0];
};

// Submit an assignment file
const submitStudentAssignment = async (
    db,
    studentId,
    studentAssignmentId,
    fileUrl
) => {
    const Assignment = AssignmentModel(db);
    const StudentAssignment = StudentAssignmentModel(db);

    const studentAssignment = await StudentAssignment.findOne({
        _id: studentAssignmentId,
        studentId,
    }).populate("assignmentId");

    if (!studentAssignment) {
        throw createError("Assignment not found for this student", 404);
    }

    const assignment = studentAssignment.assignmentId;

    if (!assignment) {
        throw createError("The original assignment no longer exists", 404);
    }

    // Do not allow submissions before the assignment starts
    if (assignment.startDate && new Date() < assignment.startDate) {
        throw createError("This assignment is not open for submission yet", 400);
    }

    // Do not allow duplicate submissions by default
    if (studentAssignment.fileUrl) {
        throw createError(
            "You have already submitted this assignment",
            409
        );
    }

    if (studentAssignment.status === "graded") {
        throw createError(
            "This assignment has already been evaluated",
            400
        );
    }

    const submittedAt = new Date();

    const isLate =
        assignment.dueDate &&
        submittedAt.getTime() > new Date(assignment.dueDate).getTime();

    studentAssignment.fileUrl = fileUrl;
    studentAssignment.submissionDate = submittedAt;
    studentAssignment.status = isLate ? "late" : "submitted";

    await studentAssignment.save();

    // Return the updated record with assignment details
    return StudentAssignment.findById(studentAssignmentId)
        .populate({
            path: "assignmentId",
            select: "title description startDate dueDate fileUrl createdAt",
        })
        .lean();
};

module.exports = {

};

module.exports = {
    createAssignment,
    getAllAssignments,
    getAssignmentById,
    updateAssignment,
    deleteAssignment,
    assignStudents,
    assignBatch,
    getAssignedStudents,
    getAssignmentStats,



    getStudentAssignments,
    getSingleStudentAssignment,
    submitStudentAssignment,
};
