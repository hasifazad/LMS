import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
    ArrowLeft,
    CalendarDays,
    Check,
    CheckCircle2,
    Clock,
    Download,
    FileText,
    Loader2,
    Search,
    Users,
    UsersRound,
    X,
} from "lucide-react";

import {
    getAssignmentById,
    getAssignedStudents,
    getAssignmentStats,
    assignStudents,
    assignBatch,
    getStudentsByMentor,
    type Assignment,
    type AssignmentStudent,
    type AssignedStudent,
    type AssignmentStats,
} from "../../services/trainer/trainer.service";

import { useTrainerAuthStore } from "../../stores/trainerAuthStore";
import { getBatches } from "../../services/batch.service";

type DistributionTab = "individual" | "batch";

const emptyStats: AssignmentStats = {
    assigned: 0,
    pending: 0,
    submitted: 0,
    graded: 0,
    late: 0,
};

const formatDate = (date?: string | null) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

// const getStudentName = (student?: AssignmentStudent | null) => {
//     if (!student) return "Unknown student";

//     const name = `${student.firstName ?? ""} ${student.lastName ?? ""
//         }`.trim();

//     return name || student.email || "Unknown student";
// };

const statusStyles: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    submitted: "bg-blue-50 text-blue-700 border-blue-200",
    graded: "bg-emerald-50 text-emerald-700 border-emerald-200",
    late: "bg-red-50 text-red-700 border-red-200",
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
        _id: string;
        batchCode?: string;
        batchName?: string;
    } | null;
    course?: {
        courseName?: string;
    };
}

const AssignmentDetails = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const trainer = useTrainerAuthStore((state) => state.trainer);

    const [assignment, setAssignment] = useState<Assignment | null>(null);
    const [students, setStudents] = useState<AssignmentStudent[]>([]);
    const [batches, setBatches] = useState([]);
    const [assignedStudents, setAssignedStudents] = useState<
        AssignedStudent[]
    >([]);
    const [stats, setStats] = useState<AssignmentStats>(emptyStats);

    const [activeTab, setActiveTab] =
        useState<DistributionTab>("individual");

    const [search, setSearch] = useState("");
    const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
    const [selectedBatchId, setSelectedBatchId] = useState("");

    const [loading, setLoading] = useState(true);
    const [distributing, setDistributing] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    console.log("studetns", batches);


    const getStudentName = (studentId: string) => {
        const student = students.find(
            (student) => student._id === studentId
        );

        if (!student) return "Unknown student";

        const name = `${student.firstName ?? ""} ${student.lastName ?? ""}`.trim();

        return name || student.email || "Unknown student";
    };


    const loadPageData = useCallback(async () => {
        if (!id) return;

        try {
            setLoading(true);

            const [assignmentData, assignedData, statsData] =
                await Promise.all([
                    getAssignmentById(id),
                    getAssignedStudents(id),
                    getAssignmentStats(id),
                ]);

            console.log("assigned data", assignedData);


            setAssignment(assignmentData);
            setAssignedStudents(assignedData);
            setStats(statsData ?? emptyStats);

            // Load students belonging to the current trainer.
            if (trainer?._id) {
                const studentData = await getStudentsByMentor(trainer._id);
                const batchData = await getBatches(trainer._id);
                setStudents(studentData ?? []);
                setBatches(batchData ?? [])
            }
        } catch (error: any) {
            console.error("Assignment details error:", error);

            toast.error(
                error?.response?.data?.message ||
                "Unable to load assignment details"
            );
        } finally {
            setLoading(false);
        }
    }, [id, trainer?._id]);

    useEffect(() => {
        loadPageData();
    }, [loadPageData]);

    const refreshDistributionData = async () => {
        if (!id) return;

        try {
            setRefreshing(true);

            const [assignedData, statsData] = await Promise.all([
                getAssignedStudents(id),
                getAssignmentStats(id),
            ]);

            setAssignedStudents(assignedData);
            setStats(statsData ?? emptyStats);
        } catch (error) {
            console.error(error);
            toast.error("Unable to refresh assignment information");
        } finally {
            setRefreshing(false);
        }
    };

    // Get unique batches from the trainer's students.
    // const batches = useMemo(() => {
    //     const batchMap = new Map<
    //         string,
    //         {
    //             _id: string;
    //             batchName: string;
    //             batchCode: string;
    //         }
    //     >();

    //     students.forEach((student) => {
    //         if (student?.batch) {
    //             batchMap.set(student?.batch, {
    //                 _id: student.batch,
    //                 batchName:
    //                     student.batch.batchName || student.batch || "Batch",
    //                 batchCode: student.batch || "",
    //             });
    //         }
    //     });

    //     return Array.from(batchMap.values());
    // }, [students]);

    // IDs of students who have already received this assignment.
    const assignedStudentIds = useMemo(
        () =>
            new Set(
                assignedStudents
                    .map((item) => item.studentId?._id)
                    .filter(Boolean)
            ),
        [assignedStudents]
    );

    const availableStudents = useMemo(() => {
        const normalizedSearch = search.toLowerCase().trim();

        return students.filter((student) => {
            if (assignedStudentIds.has(student._id)) return false;

            const name = getStudentName(student).toLowerCase();
            const email = (student.email || "").toLowerCase();
            const enrollment = (
                student.enrollmentNumber || ""
            ).toLowerCase();

            return (
                name.includes(normalizedSearch) ||
                email.includes(normalizedSearch) ||
                enrollment.includes(normalizedSearch)
            );
        });
    }, [students, search, assignedStudentIds]);

    const toggleStudent = (studentId: string) => {
        setSelectedStudentIds((previous) =>
            previous.includes(studentId)
                ? previous.filter((id) => id !== studentId)
                : [...previous, studentId]
        );
    };

    const toggleAllVisible = () => {
        const visibleIds = availableStudents.map((student) => student._id);

        const allSelected =
            visibleIds.length > 0 &&
            visibleIds.every((studentId) =>
                selectedStudentIds.includes(studentId)
            );

        if (allSelected) {
            setSelectedStudentIds((previous) =>
                previous.filter((id) => !visibleIds.includes(id))
            );
        } else {
            setSelectedStudentIds((previous) => [
                ...new Set([...previous, ...visibleIds]),
            ]);
        }
    };

    const handleAssignStudents = async () => {
        if (!id || selectedStudentIds.length === 0) {
            toast.error("Please select at least one student");
            return;
        }

        try {
            setDistributing(true);

            const result = await assignStudents(id, selectedStudentIds);

            console.log(result);


            toast.success(
                result.message || "Assignment distributed successfully"
            );

            setSelectedStudentIds([]);
            setSearch("");

            await refreshDistributionData();
        } catch (error: any) {
            console.error(error);

            toast.error(
                error?.response?.data?.message ||
                "Failed to assign students"
            );
        } finally {
            setDistributing(false);
        }
    };

    const handleAssignBatch = async () => {
        if (!id || !selectedBatchId) {
            toast.error("Please select a batch");
            return;
        }
        console.log(id, selectedBatchId);


        try {
            setDistributing(true);

            const result = await assignBatch(id, selectedBatchId);

            toast.success(
                result.message ||
                `Assignment distributed to ${result.data?.batchName || "batch"
                }`
            );

            setSelectedBatchId("");

            await refreshDistributionData();
        } catch (error: any) {
            console.error(error);

            toast.error(
                error?.response?.data?.message ||
                "Failed to assign batch"
            );
        } finally {
            setDistributing(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    if (!assignment) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                <FileText className="mx-auto mb-3 h-10 w-10 text-slate-400" />
                <h2 className="text-lg font-semibold text-slate-800">
                    Assignment not found
                </h2>
                <button
                    onClick={() => navigate("/trainer/assignment")}
                    className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
                >
                    Back to assignments
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-10">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <button
                        onClick={() => navigate("/trainer/assignment")}
                        className="mb-3 flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600"
                    >
                        <ArrowLeft size={17} />
                        Back to assignments
                    </button>

                    <h1 className="text-2xl font-bold text-slate-800">
                        Assignment Details
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        View assignment information and distribute it to students.
                    </p>
                </div>

                <button
                    onClick={() =>
                        navigate(`/trainer/assignment/${assignment._id}/edit`)
                    }
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                    Edit Assignment
                </button>
            </div>

            {/* Assignment information */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                        <FileText size={24} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h2 className="text-xl font-semibold text-slate-800">
                            {assignment.title}
                        </h2>

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                            {assignment.description || "No description provided."}
                        </p>
                    </div>
                </div>

                <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                            <CalendarDays size={19} />
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">Start date</p>
                            <p className="text-sm font-medium text-slate-800">
                                {formatDate(assignment.startDate)}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                            <Clock size={19} />
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">Due date</p>
                            <p className="text-sm font-medium text-slate-800">
                                {formatDate(assignment.dueDate)}
                            </p>
                        </div>
                    </div>
                </div>

                {assignment.fileUrl && (
                    <div className="mt-5 border-t border-slate-100 pt-4">
                        <a
                            href={assignment.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
                        >
                            <Download size={16} />
                            View assignment attachment
                        </a>
                    </div>
                )}
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {[
                    {
                        label: "Assigned",
                        value: stats.assigned,
                        icon: Users,
                        color: "text-indigo-600",
                        bg: "bg-indigo-50",
                    },
                    {
                        label: "Pending",
                        value: stats.pending,
                        icon: Clock,
                        color: "text-amber-600",
                        bg: "bg-amber-50",
                    },
                    {
                        label: "Submitted",
                        value: stats.submitted,
                        icon: FileText,
                        color: "text-blue-600",
                        bg: "bg-blue-50",
                    },
                    {
                        label: "Graded",
                        value: stats.graded,
                        icon: CheckCircle2,
                        color: "text-emerald-600",
                        bg: "bg-emerald-50",
                    },
                    {
                        label: "Late",
                        value: stats.late,
                        icon: Clock,
                        color: "text-red-600",
                        bg: "bg-red-50",
                    },
                ].map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                        >
                            <div
                                className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${item.bg} ${item.color}`}
                            >
                                <Icon size={19} />
                            </div>

                            <p className="text-2xl font-bold text-slate-800">
                                {item.value}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                {item.label}
                            </p>
                        </div>
                    );
                })}
            </section>

            {/* Distribution */}
            <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 p-5">
                    <h2 className="text-lg font-semibold text-slate-800">
                        Distribute Assignment
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Choose individual students or distribute this assignment to
                        an entire batch.
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                        <button
                            onClick={() => setActiveTab("individual")}
                            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${activeTab === "individual"
                                ? "bg-indigo-600 text-white"
                                : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                                }`}
                        >
                            <Users size={17} />
                            Individual Students
                        </button>

                        <button
                            onClick={() => setActiveTab("batch")}
                            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${activeTab === "batch"
                                ? "bg-indigo-600 text-white"
                                : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                                }`}
                        >
                            <UsersRound size={17} />
                            Entire Batch
                        </button>
                    </div>
                </div>

                <div className="p-5">
                    {activeTab === "individual" ? (
                        <div className="space-y-4">
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                <div>
                                    <h3 className="font-medium text-slate-800">
                                        Select Students
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Students already assigned are excluded.
                                    </p>
                                </div>

                                <span className="text-sm font-medium text-indigo-600">
                                    {selectedStudentIds.length} selected
                                </span>
                            </div>

                            <div className="relative">
                                <Search
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search by name, email or enrollment number..."
                                    className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>

                            <div className="overflow-hidden rounded-lg border border-slate-200">
                                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
                                    <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600">
                                        <input
                                            type="checkbox"
                                            checked={
                                                availableStudents.length > 0 &&
                                                availableStudents.every((student) =>
                                                    selectedStudentIds.includes(student._id)
                                                )
                                            }
                                            onChange={toggleAllVisible}
                                            className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
                                        />
                                        Select all visible
                                    </label>

                                    <span className="text-xs text-slate-500">
                                        {availableStudents.length} available
                                    </span>
                                </div>

                                <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                                    {availableStudents.length === 0 ? (
                                        <div className="p-8 text-center text-sm text-slate-500">
                                            No available students found.
                                        </div>
                                    ) : (
                                        availableStudents.map((student) => {
                                            const selected = selectedStudentIds.includes(
                                                student._id
                                            );

                                            return (
                                                <label
                                                    key={student._id}
                                                    className={`flex cursor-pointer items-center gap-3 px-4 py-3 transition hover:bg-slate-50 ${selected ? "bg-indigo-50/60" : ""
                                                        }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={selected}
                                                        onChange={() => toggleStudent(student._id)}
                                                        className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
                                                    />

                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                                                        {student.firstName
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate text-sm font-medium text-slate-800">
                                                            {student.firstName + " " + student.lastName}
                                                        </p>
                                                        <p className="truncate text-xs text-slate-500">
                                                            {student.email || "No email"}
                                                        </p>
                                                    </div>

                                                    <span className="hidden text-xs text-slate-500 sm:block">
                                                        {student.enrollmentNumber || ""}
                                                    </span>
                                                </label>
                                            );
                                        })
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <button
                                    onClick={() => setSelectedStudentIds([])}
                                    disabled={selectedStudentIds.length === 0 || distributing}
                                    className="text-sm font-medium text-slate-500 hover:text-slate-800 disabled:opacity-40"
                                >
                                    Clear selection
                                </button>

                                <button
                                    onClick={handleAssignStudents}
                                    disabled={
                                        selectedStudentIds.length === 0 || distributing
                                    }
                                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {distributing && (
                                        <Loader2 size={16} className="animate-spin" />
                                    )}
                                    Assign to {selectedStudentIds.length} student(s)
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="max-w-xl space-y-4">
                            <div>
                                <h3 className="font-medium text-slate-800">
                                    Select Batch
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    All active students currently belonging to this batch
                                    will receive the assignment.
                                </p>
                            </div>

                            <select
                                value={selectedBatchId}
                                onChange={(event) =>
                                    // console.log(event.target.value)

                                    setSelectedBatchId(event.target.value)
                                }
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            >
                                <option value="">Choose a batch</option>
                                {batches.map((batch) => (
                                    <option key={batch._id} value={batch._id}>
                                        {batch.batchName}
                                        {batch.batchCode ? ` (${batch.batchCode})` : ""}
                                    </option>
                                ))}
                            </select>

                            {batches.length === 0 && (
                                <p className="text-sm text-amber-600">
                                    No batches found. Check whether the student API
                                    populates the batch field.
                                </p>
                            )}

                            {selectedBatchId && (
                                <div className="rounded-lg border border-indigo-100 bg-indigo-50 p-4">
                                    <p className="text-sm font-medium text-indigo-800">
                                        {
                                            batches.find(
                                                (batch) => batch._id === selectedBatchId
                                            )?.batchName
                                        }
                                    </p>
                                    <p className="mt-1 text-xs text-indigo-600">
                                        {
                                            students.filter(
                                                (student) =>
                                                    student.batch?._id === selectedBatchId &&
                                                    student.status === "active"
                                            ).length
                                        }{" "}
                                        active students in this batch
                                    </p>
                                </div>
                            )}

                            <button
                                onClick={handleAssignBatch}
                                disabled={!selectedBatchId || distributing}
                                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {distributing && (
                                    <Loader2 size={16} className="animate-spin" />
                                )}
                                Assign to entire batch
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* Assigned student list */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800">
                            Assigned Students
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Students who have received this assignment.
                        </p>
                    </div>

                    <button
                        onClick={refreshDistributionData}
                        disabled={refreshing}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                        <Loader2
                            size={15}
                            className={refreshing ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {assignedStudents.length === 0 ? (
                    <div className="p-10 text-center">
                        <Users className="mx-auto mb-3 h-10 w-10 text-slate-300" />
                        <h3 className="font-medium text-slate-700">
                            No students assigned yet
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                            Assign this assignment to individual students or a batch.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Desktop table */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">Student</th>
                                        <th className="px-5 py-3 font-medium">Batch</th>
                                        <th className="px-5 py-3 font-medium">
                                            Assigned Via
                                        </th>
                                        <th className="px-5 py-3 font-medium">Status</th>
                                        <th className="px-5 py-3 font-medium">
                                            Submission Date
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {assignedStudents.map((record) => (
                                        <tr key={record._id} className="hover:bg-slate-50">
                                            <td className="px-5 py-4">
                                                <p className="text-sm font-medium text-slate-800">
                                                    {getStudentName(record.studentId)}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {record.studentId?.email}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-600">
                                                {record.batchId?.batchName ||
                                                    record.batchId?.batchCode ||
                                                    "-"}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="text-sm capitalize text-slate-600">
                                                    {record.assignedVia || "individual"}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[record.status] ||
                                                        "bg-slate-50 text-slate-600 border-slate-200"
                                                        }`}
                                                >
                                                    {record.status}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-600">
                                                {formatDate(record.submissionDate)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile cards */}
                        <div className="divide-y divide-slate-100 md:hidden">
                            {assignedStudents.map((record) => (
                                <div key={record._id} className="space-y-2 p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-slate-800">
                                                {getStudentName(record.studentId)}
                                            </p>
                                            <p className="truncate text-xs text-slate-500">
                                                {record.studentId?.email}
                                            </p>
                                        </div>

                                        <span
                                            className={`shrink-0 rounded-full border px-2 py-1 text-xs font-medium capitalize ${statusStyles[record.status] || ""
                                                }`}
                                        >
                                            {record.status}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                                        <span>
                                            Batch: {record.batchId?.batchCode || "-"}
                                        </span>
                                        <span>
                                            Via: {record.assignedVia || "individual"}
                                        </span>
                                        <span>
                                            Submitted: {formatDate(record.submissionDate)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </section>
        </div>
    );
};

export default AssignmentDetails;