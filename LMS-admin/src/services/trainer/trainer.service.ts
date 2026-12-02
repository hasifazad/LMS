import api from "../api";

export const getMentors = async () => {
  const response = await api.get("/trainer/mentor/all");


  return response.data;
};

export const getUserById = async (id: string) => {
  const response = await api.get(`/users/${id}`);
  return response.data;
};

export const deleteUser = async (id: string) => {
  const response = await api.delete(`/users/${id}`);
  return response.data;
};

export const updateTrainer = async (id: string, data: any) => {
  const response = await api.put(`/trainer/${id}`, data);
  return response.data;
};

// services/mentorService.ts


import { MentorResponse } from "../../pages/admin/TrainerDetail";

export const getMentorById = async (
  mentorId: string
): Promise<MentorResponse> => {
  console.log(mentorId);

  const response = await api.get<MentorResponse>(
    `/trainer?id=${mentorId}`
  );

  console.log(response);

  return response.data;
};





export interface TrainerLoginData {
  email?: string;
  password?: string;
}

export const trainerLogin = async (data: TrainerLoginData) => {
  const response = await api.post("/trainer/login-password", data);

  return response.data;
};


export interface Student {
  _id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  profilePicture?: string;
  enrollmentNumber?: string;
  status?: string;
  batch?: {
    batchCode?: string;
  };
  course?: {
    courseName?: string;
  };
}

export const getStudentsByMentor = async (
  mentorId: string
): Promise<Student[]> => {
  const response = await api.get(
    `/student/by-mentor?mentorId=${mentorId}`
  );

  return Array.isArray(response.data?.data)
    ? response.data.data
    : [];
};


// student details

export const getStudentById = async (studentId: string) => {
  const response = await api.get(
    `/student/${studentId}`
  );

  return response.data.data;
};

export const getStudentAttendance = async (
  studentId: string
) => {
  const response = await api.get(
    `/student/attendance/${studentId}`
  );

  return response.data.data;
};

export const getStudentCourseModules = async (
  studentId: string
) => {
  const response = await api.get(
    `/student/${studentId}/course/module`
  );

  return response.data.data;
};

export const addStudentModule = async (
  studentId: string,
  data: unknown
) => {
  const response = await api.put(
    `/student/${studentId}/course/module`,
    data
  );

  return response.data;
};

export const updateStudentModule = async (
  studentId: string,
  moduleId: string,
  data: unknown
) => {
  const response = await api.patch(
    `/student/${studentId}/course/module/${moduleId}`,
    data
  );

  return response.data;
};

export const deleteStudentModule = async (
  studentId: string,
  moduleId: string
) => {
  const response = await api.delete(
    `/student/${studentId}/course/module/${moduleId}`
  );

  return response.data;
};

export const getStudentProjects = async (
  studentId: string
) => {
  const response = await api.get(
    `/student/${studentId}/project`
  );

  return response.data.data;
};

export const createStudentProject = async (
  studentId: string,
  data: unknown
) => {
  const response = await api.post(
    `/student/${studentId}/project`,
    data
  );

  return response.data;
};

export const updateStudentProject = async (
  studentId: string,
  projectId: string,
  data: unknown
) => {
  const response = await api.put(
    `/student/${studentId}/project/${projectId}`,
    data
  );

  return response.data;
};

export const deleteStudentProject = async (
  studentId: string,
  projectId: string
) => {
  const response = await api.delete(
    `/student/${studentId}/project/${projectId}`
  );

  return response.data;
};

export const addProjectReview = async (
  studentId: string,
  projectId: string,
  data: unknown
) => {
  const response = await api.put(
    `/student/${studentId}/project/${projectId}/review`,
    data
  );

  return response.data;
};

export const updateProjectReview = async (
  studentId: string,
  projectId: string,
  reviewId: string,
  data: unknown
) => {
  const response = await api.patch(
    `/student/${studentId}/project/${projectId}/review/${reviewId}`,
    data
  );

  return response.data;
};

export const deleteProjectReview = async (
  studentId: string,
  projectId: string,
  reviewId: string
) => {
  const response = await api.delete(
    `/student/${studentId}/project/${projectId}/review/${reviewId}`
  );

  return response.data;
};

export const getStudentAssignments = async (
  studentId: string
) => {
  const response = await api.get(
    `/student/${studentId}/assignment`
  );




  return response.data;
};

export const deleteStudentAssignment = async (
  studentId: string,
  assignmentId: string
) => {
  const response = await api.delete(
    `/student/${studentId}/assignment/${assignmentId}`
  );

  return response.data;
};



export interface BatchSchedule {
  _id: string;
  batchCode: string;
  batchName: string;
  startTime: string;
  endTime: string;
  course?: {
    courseName?: string;
  };
}

interface GetMentorBatchesParams {
  mentorId: string;
  day: string;
}

export const getMentorBatchesByDay = async ({
  mentorId,
  day,
}: GetMentorBatchesParams): Promise<BatchSchedule[]> => {
  const response = await api.get("/batch", {
    params: {
      mentorId,
      day,
    },
  });

  return response.data.data;
};


export interface Course {
  _id: string;
  courseCode: string;
  courseName: string;
  description: string;
  duration: number;
  image?: string;
  modules: string[];
}

interface CourseResponse {
  success: boolean;
  message: string;
  data: Course[];
}

export const getCourses = async (trainerId: string): Promise<Course[]> => {
  const response = await api.get<CourseResponse>(
    `/course/trainer/${trainerId}`
  );

  return response.data.data;
};



export interface Assignment {
  _id: string;
  title: string;
  description: string | null;
  startDate: string | null;
  dueDate: string | null;
  fileUrl: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAssignmentPayload {
  title: string;
  description: string | null;
  startDate: string | null;
  dueDate: string | null;
  fileUrl: string | null;
  createdBy: string | null
}

export const createAssignment = async (
  data: CreateAssignmentPayload
): Promise<Assignment> => {
  const response = await api.post("/assignment", data);

  // Supports either { data: assignment } or { assignment: assignment }
  const result = response.data;

  return result.assignment ?? result.data ?? result;
};



export const getAssignments = async (id: string): Promise<Assignment[]> => {
  const response = await api.get(`/assignment?createdBy=${id}`);
  const result = response.data;

  console.log(response.data);


  return result.assignments ?? result.data ?? result;
};

export const deleteAssignment = async (
  id: string
): Promise<void> => {
  await api.delete(`/assignment/${id}`);
};


export interface AssignmentStudent {
  _id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  enrollmentNumber?: string;
  profilePicture?: string;
  status?: string;
  batch?: {
    _id?: string;
    batchName?: string;
    batchCode?: string;
  } | null;
}

export interface AssignedStudent {
  _id: string;
  studentId: AssignmentStudent;
  batchId?: {
    _id: string;
    batchName?: string;
    batchCode?: string;
  } | null;
  assignedVia: "individual" | "batch";
  status: "pending" | "submitted" | "graded" | "late";
  submissionDate?: string | null;
  grade?: string | null;
  feedback?: string | null;
  fileUrl?: string | null;
}

export interface AssignmentStats {
  assigned: number;
  pending: number;
  submitted: number;
  graded: number;
  late: number;
}

export const getAssignmentById = async (
  id: string
): Promise<Assignment> => {
  const response = await api.get(`/assignment/${id}`);
  return response.data.data;
};

export const assignStudents = async (
  assignmentId: string,
  studentIds: string[]
) => {
  const response = await api.post(
    `/assignment/${assignmentId}/assign-students`,
    { studentIds }
  );
  return response.data;
};

export const assignBatch = async (
  assignmentId: string,
  batchId: string
) => {
  const response = await api.post(
    `/assignment/${assignmentId}/assign-batch`,
    { batchId }
  );
  return response.data;
};

export const getAssignedStudents = async (
  assignmentId: string
): Promise<AssignedStudent[]> => {
  const response = await api.get(
    `/assignment/${assignmentId}/students`
  );
  return response.data.data ?? [];
};

export const getAssignmentStats = async (
  assignmentId: string
): Promise<AssignmentStats> => {
  const response = await api.get(
    `/assignment/${assignmentId}/stats`
  );
  return response.data.data;
};
