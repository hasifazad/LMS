
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Search,
    FileText,
    CalendarDays,
    Clock,
    Eye,
    Pencil,
    Trash2,
    RefreshCw,
    LoaderCircle,
    ClipboardList,
    X,
} from "lucide-react";

import {
    getAssignments,
    deleteAssignment,
    type Assignment,
} from "../../services/trainer/trainer.service";
import { useTrainerAuthStore } from "../../stores/trainerAuthStore";

export default function Assignment() {
    const navigate = useNavigate();

    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const { trainer } = useTrainerAuthStore((state) => state);

    const loadAssignments = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getAssignments(trainer._id);
            setAssignments(data);
        } catch {
            setError("Unable to load assignments. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadAssignments();
    }, [loadAssignments]);

    const filteredAssignments = useMemo(() => {
        const query = search.trim().toLowerCase();

        return assignments
            .filter((assignment) => {
                return (
                    assignment.title.toLowerCase().includes(query) ||
                    (assignment.description ?? "").toLowerCase().includes(query)
                );
            })
            .sort((a, b) => {
                const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                return dateB - dateA;
            });
    }, [assignments, search]);

    const handleDelete = async (assignment: Assignment) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${assignment.title}"?`
        );

        if (!confirmed) return;

        setDeletingId(assignment._id);
        setError("");

        try {
            await deleteAssignment(assignment._id);

            setAssignments((current) =>
                current.filter((item) => item._id !== assignment._id)
            );
        } catch {
            setError("Unable to delete the assignment. Please try again.");
        } finally {
            setDeletingId(null);
        }
    };

    const formatDate = (value: string | null) => {
        if (!value) return "Not set";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return "Invalid date";

        return new Intl.DateTimeFormat("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        }).format(date);
    };

    const isPastDue = (value: string | null) => {
        if (!value) return false;

        const dueDate = new Date(value);
        const today = new Date();

        today.setHours(0, 0, 0, 0);
        dueDate.setHours(0, 0, 0, 0);

        return dueDate < today;
    };

    const inputClass =
        "w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                {/* Page header */}
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
                            <ClipboardList size={17} />
                            Learning Management System
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Assignments
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Create and manage assignments for your students.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/trainer/assignment/create")}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                    >
                        <Plus size={18} />
                        Create assignment
                    </button>
                </div>

                {/* Summary and search */}
                <div className="mb-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">
                                    Total assignments
                                </p>

                                <p className="mt-2 text-3xl font-bold text-slate-900">
                                    {loading ? "—" : assignments.length}
                                </p>
                            </div>

                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <FileText size={22} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <label
                            htmlFor="assignment-search"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Search assignments
                        </label>

                        <div className="relative">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                id="assignment-search"
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search by title or description..."
                                className={inputClass}
                            />

                            {search && (
                                <button
                                    type="button"
                                    aria-label="Clear search"
                                    onClick={() => setSearch("")}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                >
                                    <X size={17} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Error state */}
                {error && (
                    <div
                        role="alert"
                        className="mb-5 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
                    >
                        <span>{error}</span>

                        <button
                            type="button"
                            onClick={loadAssignments}
                            disabled={loading || deletingId !== null}
                            className="inline-flex items-center gap-2 font-semibold hover:underline disabled:opacity-50"
                        >
                            <RefreshCw size={15} />
                            Retry
                        </button>
                    </div>
                )}

                {/* Assignment table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                All assignments
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                {loading
                                    ? "Loading assignments..."
                                    : `Showing ${filteredAssignments.length} of ${assignments.length} assignments`}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={loadAssignments}
                            disabled={loading || deletingId !== null}
                            className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 sm:self-auto"
                        >
                            <RefreshCw
                                size={15}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>
                    </div>

                    {loading ? (
                        <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-6 py-16 text-slate-500">
                            <LoaderCircle
                                size={30}
                                className="animate-spin text-indigo-600"
                            />
                            <p className="text-sm">Loading assignments...</p>
                        </div>
                    ) : filteredAssignments.length === 0 ? (
                        <div className="flex min-h-64 flex-col items-center justify-center px-6 py-16 text-center">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                <ClipboardList size={27} />
                            </div>

                            <h3 className="font-semibold text-slate-900">
                                {search ? "No assignments found" : "No assignments yet"}
                            </h3>

                            <p className="mt-2 max-w-sm text-sm text-slate-500">
                                {search
                                    ? "Try a different search term."
                                    : "Create your first assignment to get started."}
                            </p>

                            {search ? (
                                <button
                                    type="button"
                                    onClick={() => setSearch("")}
                                    className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                                >
                                    Clear search
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => navigate("/trainer/assignment/create")}
                                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                                >
                                    <Plus size={17} />
                                    Create assignment
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-left">
                                <thead className="bg-slate-50">
                                    <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        <th className="px-6 py-4">Assignment</th>
                                        <th className="px-6 py-4">Start date</th>
                                        <th className="px-6 py-4">Due date</th>
                                        <th className="px-6 py-4">Created</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {filteredAssignments.map((assignment) => (
                                        <tr
                                            key={assignment._id}
                                            className="transition hover:bg-slate-50/70"
                                        >
                                            <td className="max-w-sm px-6 py-5">
                                                <div className="flex items-start gap-3">
                                                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                                        <FileText size={19} />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-slate-900">
                                                            {assignment.title}
                                                        </p>

                                                        <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                                                            {assignment.description ||
                                                                "No description provided"}
                                                        </p>

                                                        {assignment.fileUrl && (
                                                            <a
                                                                href={assignment.fileUrl}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="mt-2 inline-block text-xs font-medium text-indigo-600 hover:underline"
                                                            >
                                                                View reference file
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-5 text-sm text-slate-600">
                                                <span className="inline-flex items-center gap-2">
                                                    <CalendarDays
                                                        size={15}
                                                        className="text-slate-400"
                                                    />
                                                    {formatDate(assignment.startDate)}
                                                </span>
                                            </td>

                                            <td className="px-6 py-5 text-sm">
                                                <span
                                                    className={`inline-flex items-center gap-2 ${isPastDue(assignment.dueDate)
                                                        ? "font-medium text-red-600"
                                                        : "text-slate-600"
                                                        }`}
                                                >
                                                    <Clock
                                                        size={15}
                                                        className={
                                                            isPastDue(assignment.dueDate)
                                                                ? "text-red-500"
                                                                : "text-slate-400"
                                                        }
                                                    />
                                                    {formatDate(assignment.dueDate)}
                                                </span>

                                                {isPastDue(assignment.dueDate) && (
                                                    <p className="mt-1 text-xs text-red-500">
                                                        Past due
                                                    </p>
                                                )}
                                            </td>

                                            <td className="px-6 py-5 text-sm text-slate-500">
                                                {formatDate(assignment.createdAt)}
                                            </td>

                                            <td className="px-6 py-5">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button
                                                        type="button"
                                                        title="View assignment"
                                                        aria-label={`View ${assignment.title}`}
                                                        onClick={() =>
                                                            navigate(`/trainer/assignment/${assignment._id}`)
                                                        }
                                                        className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        title="Edit assignment"
                                                        aria-label={`Edit ${assignment.title}`}
                                                        onClick={() =>
                                                            navigate(
                                                                `/trainer/assignment/${assignment._id}/edit`
                                                            )
                                                        }
                                                        className="rounded-lg p-2 text-slate-500 transition hover:bg-amber-50 hover:text-amber-600"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        title="Delete assignment"
                                                        aria-label={`Delete ${assignment.title}`}
                                                        disabled={deletingId !== null}
                                                        onClick={() => void handleDelete(assignment)}
                                                        className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        {deletingId === assignment._id ? (
                                                            <LoaderCircle
                                                                size={17}
                                                                className="animate-spin"
                                                            />
                                                        ) : (
                                                            <Trash2 size={17} />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
