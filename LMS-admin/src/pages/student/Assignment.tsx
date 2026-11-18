import {
    CalendarDays,
    ChevronRight,
    ClipboardList,
    FileText,
    Sparkles,
} from "lucide-react";

import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { getStudentAssignments } from "../../services";
import type { StudentAssignment } from "../../services";
import { useStudentAuthStore } from "../../stores/studentAuthStore";
import Loading from "../../components/common/Loading";

const formatDate = (date?: string | null) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const statusStyle: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    submitted: "bg-blue-100 text-blue-700",
    graded: "bg-emerald-100 text-emerald-700",
    late: "bg-red-100 text-red-700",
};

const AssignmentsPage = () => {
    const navigate = useNavigate();
    const { student: user } = useStudentAuthStore();

    const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!user?._id) return;

        const fetchAssignments = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getStudentAssignments(user._id);

                console.log(data);
                
                setAssignments(data || []);
            } catch (error: any) {
                console.error(error);

                setError(
                    error.response?.data?.message ||
                    "Unable to load assignments. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAssignments();
    }, [user?._id]);

    if (!user) {
        return <Navigate to="/student/login" replace />;
    }

    if (loading) {
        return <Loading />;
    }

    if (error) {
        return (
            <div className="flex min-h-[500px] items-center justify-center px-6">
                <div className="text-center">
                    <h2 className="text-lg font-semibold text-gray-800">
                        Something went wrong
                    </h2>
                    <p className="mt-2 text-sm text-gray-500">{error}</p>
                </div>
            </div>
        );
    }

    if (assignments.length === 0) {
        return (
            <div className="flex min-h-[500px] items-center justify-center px-6">
                <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-gray-100 bg-white px-8 py-14 text-center shadow-sm">
                    <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gray-50" />
                    <div className="absolute -bottom-20 -left-16 h-44 w-44 rounded-full bg-gray-50" />

                    <div className="relative">
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gray-50">
                            <ClipboardList
                                size={38}
                                strokeWidth={1.5}
                                className="text-gray-400"
                            />
                        </div>

                        <div className="mb-3 flex items-center justify-center gap-1.5 text-xs font-medium text-gray-400">
                            <Sparkles size={13} />
                            ASSIGNMENTS
                        </div>

                        <h1 className="text-2xl font-semibold tracking-tight text-gray-800">
                            No Assignments Yet
                        </h1>

                        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-gray-500">
                            You don't have any assignments at the moment. New
                            assignments will appear here once they are assigned to you.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="mx-auto max-w-6xl">
                <div className="mb-8">
                    <h1 className="text-3xl font-semibold text-gray-900">
                        Assignments
                    </h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Track and manage your assignment submissions.
                    </p>
                </div>

                <div className="space-y-4">
                    {assignments.map((item) => {
                        const assignment = item.assignmentId;

                        if (!assignment) return null;

                        return (
                            <button
                                key={item._id}
                                onClick={() =>
                                    navigate(`/student/assignments/${item._id}`)
                                }
                                className="group w-full rounded-3xl border border-gray-200 bg-white p-6 text-left transition-all duration-200 hover:border-gray-300 hover:bg-gray-50"
                            >
                                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50">
                                            <FileText size={22} />
                                        </div>

                                        <div className="min-w-0">
                                            <h2 className="text-lg font-semibold text-gray-900">
                                                {assignment.title}
                                            </h2>

                                            <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-6 text-gray-500">
                                                {assignment.description || "No description provided."}
                                            </p>

                                            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-500">
                                                <span className="flex items-center gap-2">
                                                    <CalendarDays size={16} />
                                                    Due: {formatDate(assignment.dueDate)}
                                                </span>

                                                {item.submissionDate && (
                                                    <span>
                                                        Submitted: {formatDate(item.submissionDate)}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-4">
                                        <span
                                            className={`rounded-xl px-4 py-2 text-xs font-medium capitalize ${statusStyle[item.status] ||
                                                "bg-gray-100 text-gray-700"
                                                }`}
                                        >
                                            {item.status}
                                        </span>

                                        <ChevronRight
                                            size={20}
                                            className="text-gray-400 transition-transform duration-200 group-hover:translate-x-1"
                                        />
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default AssignmentsPage;