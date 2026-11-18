import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";

import {
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Download,
    FileText,
    Loader2,
    UploadCloud,
    X,
} from "lucide-react";

import toast from "react-hot-toast";

import Loading from "../../components/common/Loading";
import { useStudentAuthStore } from "../../stores/studentAuthStore";

import {
    getSingleStudentAssignment,
    submitStudentAssignment,
} from "../../services";

import type { StudentAssignment } from "../../services";

const formatDate = (date?: string | null) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const statusStyles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    submitted: "bg-blue-100 text-blue-700",
    graded: "bg-emerald-100 text-emerald-700",
    late: "bg-red-100 text-red-700",
};

const AssignmentDetails = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const { student: user } = useStudentAuthStore();

    const [assignment, setAssignment] =
        useState<StudentAssignment | null>(null);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const fetchAssignment = async () => {
        if (!user?._id || !id) return;

        try {
            setLoading(true);
            setError("");

            const data = await getSingleStudentAssignment(user._id, id);
            console.log(data);
            
            setAssignment(data);
        } catch (error: any) {
            console.error(error);

            setError(
                error.response?.data?.message ||
                "Failed to load assignment details."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAssignment();
    }, [user?._id, id]);

    if (!user) {
        return <Navigate to="/student/login" replace />;
    }

    if (loading) {
        return <Loading />;
    }

    if (error || !assignment) {
        return (
            <div className="flex min-h-[500px] items-center justify-center px-6">
                <div className="text-center">
                    <h2 className="text-lg font-semibold text-gray-800">
                        Unable to load assignment
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        {error || "Assignment not found."}
                    </p>

                    <button
                        onClick={() => navigate("/student/assignments")}
                        className="mt-5 rounded-xl bg-black px-5 py-3 text-sm font-medium text-white"
                    >
                        Back to assignments
                    </button>
                </div>
            </div>
        );
    }

    const assignmentInfo = assignment.assignmentId;

    const isGraded = assignment.status === "graded";
    const canSubmit = assignment.status === "pending" ||
        assignment.status === "late";

    const handleFileChange = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        // Example maximum upload size: 20 MB
        if (file.size > 20 * 1024 * 1024) {
            toast.error("File size cannot exceed 20 MB");
            event.target.value = "";
            return;
        }

        setSelectedFile(file);
    };

    const handleSubmit = async () => {
        if (!selectedFile) {
            toast.error("Please select a file to submit");
            return;
        }

        if (!user?._id || !id) return;

        try {
            setSubmitting(true);

            const response = await submitStudentAssignment(
                user._id,
                id,
                selectedFile
            );

            toast.success(
                response.message || "Assignment submitted successfully"
            );

            setSelectedFile(null);

            await fetchAssignment();
        } catch (error: any) {
            console.error(error);

            toast.error(
                error.response?.data?.message ||
                "Failed to submit assignment"
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="mx-auto max-w-5xl space-y-6">

                {/* Back navigation */}
                <button
                    onClick={() => navigate("/student/assignments")}
                    className="flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-900"
                >
                    <ArrowLeft size={17} />
                    Back to assignments
                </button>

                {/* Assignment header */}
                <section className="rounded-3xl border border-gray-200 bg-white p-8">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-3xl border border-gray-200 bg-gray-50">
                                <FileText size={26} />
                            </div>

                            <h1 className="text-3xl font-semibold text-gray-900">
                                {assignmentInfo.title}
                            </h1>

                            <p className="mt-4 max-w-3xl whitespace-pre-wrap text-sm leading-7 text-gray-500">
                                {assignmentInfo.description ||
                                    "No description provided."}
                            </p>
                        </div>

                        <span
                            className={`shrink-0 rounded-2xl px-5 py-3 text-sm font-medium capitalize ${statusStyles[assignment.status] ||
                                "bg-gray-100 text-gray-700"
                                }`}
                        >
                            {assignment.status}
                        </span>
                    </div>
                </section>

                {/* Timeline and evaluation */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                    {/* Timeline */}
                    <section className="rounded-3xl border border-gray-200 bg-white p-6">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Assignment Timeline
                        </h2>

                        <div className="mt-6 space-y-5">
                            <div className="flex items-start gap-4">
                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50">
                                    <CalendarDays size={18} />
                                </div>

                                <div>
                                    <p className="text-sm text-gray-500">Start Date</p>
                                    <h3 className="mt-1 font-medium text-gray-900">
                                        {formatDate(assignmentInfo.startDate)}
                                    </h3>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50">
                                    <Clock3 size={18} />
                                </div>

                                <div>
                                    <p className="text-sm text-gray-500">Due Date</p>
                                    <h3 className="mt-1 font-medium text-gray-900">
                                        {formatDate(assignmentInfo.dueDate)}
                                    </h3>
                                </div>
                            </div>

                            {assignment.submissionDate && (
                                <div className="flex items-start gap-4">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50">
                                        <CheckCircle2 size={18} />
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Submitted On
                                        </p>
                                        <h3 className="mt-1 font-medium text-gray-900">
                                            {formatDate(assignment.submissionDate)}
                                        </h3>
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Evaluation */}
                    <section className="rounded-3xl border border-gray-200 bg-white p-6">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Evaluation
                        </h2>

                        <div className="mt-6 space-y-5">
                            <div>
                                <p className="text-sm text-gray-500">Grade</p>
                                <h3 className="mt-1 text-2xl font-semibold text-gray-900">
                                    {assignment.grade || "Not evaluated yet"}
                                </h3>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">Trainer Feedback</p>

                                <div className="mt-3 min-h-24 rounded-2xl border border-gray-200 bg-gray-50 p-4">
                                    <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                                        {assignment.feedback ||
                                            "Your trainer has not provided feedback yet."}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Trainer attachment */}
                {assignmentInfo.fileUrl && (
                    <section className="rounded-3xl border border-gray-200 bg-white p-6">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Assignment Attachment
                        </h2>

                        <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <FileText className="text-gray-500" size={22} />

                                <div>
                                    <h3 className="font-medium text-gray-900">
                                        Assignment resource
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-500">
                                        File provided by your trainer
                                    </p>
                                </div>
                            </div>

                            <a
                                href={assignmentInfo.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
                            >
                                <Download size={16} />
                                View Attachment
                            </a>
                        </div>
                    </section>
                )}

                {/* Previous submission */}
                {assignment.fileUrl && (
                    <section className="rounded-3xl border border-gray-200 bg-white p-6">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Your Submission
                        </h2>

                        <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <CheckCircle2 className="text-emerald-600" size={22} />

                                <div>
                                    <h3 className="font-medium text-gray-900">
                                        Assignment submitted
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Submitted on {formatDate(assignment.submissionDate)}
                                    </p>
                                </div>
                            </div>

                            <a
                                href={assignment.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                            >
                                <Download size={16} />
                                View Submitted File
                            </a>
                        </div>
                    </section>
                )}

                {/* Submission form */}
                {canSubmit && (
                    <section className="rounded-3xl border border-gray-200 bg-white p-6">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Submit Your Assignment
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                            Upload your completed assignment below.
                            Maximum file size: 20 MB.
                        </p>

                        <label
                            htmlFor="assignment-file"
                            className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center transition hover:border-gray-500 hover:bg-gray-100"
                        >
                            <UploadCloud size={35} className="text-gray-400" />

                            <p className="mt-3 text-sm font-medium text-gray-800">
                                Click to upload your assignment
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                                PDF, ZIP, DOC, DOCX or other supported formats
                            </p>

                            <input
                                id="assignment-file"
                                type="file"
                                className="hidden"
                                onChange={handleFileChange}
                            />
                        </label>

                        {selectedFile && (
                            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
                                <div className="flex min-w-0 items-center gap-3">
                                    <FileText className="shrink-0 text-indigo-600" size={20} />

                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-gray-800">
                                            {selectedFile.name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                                        </p>
                                    </div>
                                </div>

                                <button
                                    onClick={() => setSelectedFile(null)}
                                    type="button"
                                    className="text-gray-500 hover:text-red-600"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        )}

                        <div className="mt-5 flex justify-end">
                            <button
                                onClick={handleSubmit}
                                disabled={!selectedFile || submitting}
                                className="inline-flex items-center gap-2 rounded-xl bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 size={17} className="animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <UploadCloud size={17} />
                                        Submit Assignment
                                    </>
                                )}
                            </button>
                        </div>
                    </section>
                )}

                {isGraded && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                        Your assignment has been evaluated by your trainer.
                    </div>
                )}
            </div>
        </div>
    );
};

export default AssignmentDetails;