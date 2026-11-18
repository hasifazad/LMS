
const mongoose = require('mongoose');
const assignmentService = require('../services/assignment.service');

// Create assignment
const createAssignment = async (req, res) => {

    console.log(req.body);

    try {
        const {
            title,
            description,
            startDate,
            dueDate,
            fileUrl,
            createdBy
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Assignment title is required'
            });
        }

        if (!createdBy || !mongoose.isValidObjectId(createdBy)) {
            return res.status(400).json({
                success: false,
                message: 'A valid createdBy teacher ID is required'
            });
        }

        const assignment = await assignmentService.createAssignment(req.db, {
            title,
            description,
            startDate,
            dueDate,
            fileUrl,
            createdBy
        });

        return res.status(201).json({
            success: true,
            message: 'Assignment created successfully',
            data: assignment
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to create assignment',
            error: error.message
        });
    }
};

// Get all assignments
const getAllAssignments = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit, 10) || 10)
        );

        const { createdBy } = req.query;

        console.log(req.query, page, limit);


        if (createdBy && !mongoose.isValidObjectId(createdBy)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid teacher ID'
            });
        }

        const result = await assignmentService.getAllAssignments(req.db, {
            page,
            limit,
            createdBy
        });

        return res.status(200).json({
            success: true,
            message: 'Assignments fetched successfully',
            data: result.assignments,
            pagination: result.pagination
        });
    } catch (error) {
        console.log(error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch assignments',
            error: error.message
        });
    }
};

// Get assignment by ID
const getAssignmentById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid assignment ID'
            });
        }

        const assignment = await assignmentService.getAssignmentById(req.db, id);

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Assignment fetched successfully',
            data: assignment
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch assignment',
            error: error.message
        });
    }
};

// Update assignment
const updateAssignment = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid assignment ID'
            });
        }

        // Only allow assignment fields to be updated.
        const allowedFields = [
            'title',
            'description',
            'startDate',
            'dueDate',
            'fileUrl'
        ];

        const updateData = {};

        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                updateData[field] = req.body[field];
            }
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid fields provided for update'
            });
        }

        if (
            Object.prototype.hasOwnProperty.call(updateData, 'title') &&
            (typeof updateData.title !== 'string' ||
                !updateData.title.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: 'Assignment title cannot be empty'
            });
        }

        const assignment = await assignmentService.updateAssignment(req.db,
            id,
            updateData
        );

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Assignment updated successfully',
            data: assignment
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to update assignment',
            error: error.message
        });
    }
};

// Delete assignment
const deleteAssignment = async (req, res) => {
    try {
        const { id } = req.params;

        console.log(id);


        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid assignment ID'
            });
        }

        const assignment = await assignmentService.deleteAssignment(req.db, id);

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Assignment deleted successfully',
            data: assignment
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to delete assignment',
            error: error.message
        });
    }
};


const assignStudents = async (req, res) => {
    try {
        const { id } = req.params;
        const { studentIds } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid assignment ID'
            });
        }

        if (!Array.isArray(studentIds) || studentIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide at least one student ID'
            });
        }

        const invalidIds = studentIds.filter(
            studentId => !mongoose.isValidObjectId(studentId)
        );

        if (invalidIds.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'One or more student IDs are invalid'
            });
        }

        const uniqueStudentIds = [...new Set(studentIds)];

        const result = await assignmentService.assignStudents(
            req.db,
            id,
            uniqueStudentIds
        );

        return res.status(200).json({
            success: true,
            message: 'Assignment distributed to students successfully',
            data: result
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: 'Failed to assign students',
            error: error.message
        });
    }
};

const assignBatch = async (req, res) => {
    try {
        const { id } = req.params;
        const { batchId } = req.body;

        console.log(id, batchId);


        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid assignment ID'
            });
        }

        if (!batchId || !mongoose.isValidObjectId(batchId)) {
            return res.status(400).json({
                success: false,
                message: 'A valid batch ID is required'
            });
        }

        const result = await assignmentService.assignBatch(
            req.db,
            id,
            batchId
        );
        console.log(result);

        return res.status(200).json({
            success: true,
            message: 'Assignment distributed to batch successfully',
            data: result
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: 'Failed to assign batch',
            error: error.message
        });
    }
};


const getAssignedStudents = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid assignment ID'
            });
        }

        const assignment = await assignmentService.getAssignmentById(
            req.db,
            id
        );

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found'
            });
        }

        const students = await assignmentService.getAssignedStudents(
            req.db,
            id
        );

        return res.status(200).json({
            success: true,
            message: 'Assigned students fetched successfully',
            data: students
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch assigned students',
            error: error.message
        });
    }
};


const getAssignmentStats = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid assignment ID'
            });
        }

        const assignment = await assignmentService.getAssignmentById(
            req.db,
            id
        );

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found'
            });
        }

        const stats = await assignmentService.getAssignmentStats(
            req.db,
            id
        );

        return res.status(200).json({
            success: true,
            message: 'Assignment statistics fetched successfully',
            data: stats
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch assignment statistics',
            error: error.message
        });
    }
};


const getAuthenticatedStudentId = (req) => {
    // Adjust this according to your existing student authentication middleware
    return req.user?._id || req.user?.id;
};

const validateStudentAccess = (req, res) => {
    const authenticatedStudentId = getAuthenticatedStudentId(req);
    const requestedStudentId = req.params.studentId;

    if (!authenticatedStudentId) {
        res.status(401).json({
            success: false,
            message: "Authentication required",
        });
        return false;
    }

    if (
        !mongoose.Types.ObjectId.isValid(requestedStudentId) ||
        authenticatedStudentId.toString() !== requestedStudentId
    ) {
        res.status(403).json({
            success: false,
            message: "You are not authorized to access these assignments",
        });
        return false;
    }

    return true;
};

// GET /:studentId/assignment
const getStudentAssignments = async (req, res) => {
    try {


        const { studentId } = req.params;

        console.log(studentId);


        const assignments =
            await assignmentService.getStudentAssignments(
                req.db,
                studentId
            );

        return res.status(200).json({
            success: true,
            message: "Student assignments fetched successfully",
            data: assignments,
        });
    } catch (error) {
        console.error("getStudentAssignments error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to fetch student assignments",
        });
    }
};

// GET /:studentId/assignment/:studentAssignmentId
const getSingleStudentAssignment = async (req, res) => {
    try {

        const { studentId, studentAssignmentId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(studentAssignmentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student assignment ID",
            });
        }

        const assignment =
            await assignmentService.getSingleStudentAssignment(
                req.db,
                studentId,
                studentAssignmentId
            );

        return res.status(200).json({
            success: true,
            message: "Assignment details fetched successfully",
            data: assignment,
        });
    } catch (error) {
        console.error("getSingleStudentAssignment error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to fetch assignment details",
        });
    }
};

// POST /:studentId/assignment/:studentAssignmentId/submit
const submitStudentAssignment = async (req, res) => {
    try {
        if (!validateStudentAccess(req, res)) return;

        const { studentId, studentAssignmentId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(studentAssignmentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student assignment ID",
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload an assignment file",
            });
        }

        // Adapt this depending on your file storage provider.
        // For local Multer storage, req.file.path is commonly used.
        // For Cloudinary/S3, use the URL returned by that provider.
        const fileUrl =
            req.file.location ||
            req.file.path ||
            req.file.secure_url;

        if (!fileUrl) {
            return res.status(500).json({
                success: false,
                message: "Uploaded file URL could not be determined",
            });
        }

        const assignment =
            await studentAssignmentService.submitStudentAssignment(
                req.db,
                studentId,
                studentAssignmentId,
                fileUrl
            );

        return res.status(200).json({
            success: true,
            message: "Assignment submitted successfully",
            data: assignment,
        });
    } catch (error) {
        console.error("submitStudentAssignment error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to submit assignment",
        });
    }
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
