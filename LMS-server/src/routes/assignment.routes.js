
const express = require('express');
const router = express.Router();

const assignmentController = require('../controllers/assignment.controller');



// POST /api/assignments
router.post('/', assignmentController.createAssignment);

// GET /api/assignments?page=1&limit=10
router.get('/', assignmentController.getAllAssignments);

// GET /api/assignments/:id
router.get('/:id', assignmentController.getAssignmentById);

// PATCH /api/assignments/:id
router.patch('/:id', assignmentController.updateAssignment);

// DELETE /api/assignments/:id
router.delete('/:id', assignmentController.deleteAssignment);


// Assignment distribution
router.post('/:id/assign-students',
    assignmentController.assignStudents
);

router.post('/:id/assign-batch',
    assignmentController.assignBatch
);

// Assignment tracking
router.get('/:id/students',
    assignmentController.getAssignedStudents
);

router.get('/:id/stats',
    assignmentController.getAssignmentStats
);



router.get(
    "/student/:studentId",
    assignmentController.getStudentAssignments
);



// Get one student's assignment details
router.get(
    "/:studentAssignmentId/student/:studentId",
    assignmentController.getSingleStudentAssignment
);

// Submit assignment
router.post(
    "/:studentId/assignment/:studentAssignmentId/submit",
    // upload.single("file"),
    assignmentController.submitStudentAssignment
);


module.exports = router;
