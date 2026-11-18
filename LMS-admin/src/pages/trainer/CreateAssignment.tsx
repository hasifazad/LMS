
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
    CalendarDays,
    FileText,
    Link as LinkIcon,
    LoaderCircle,
    Plus,
    RotateCcw,
} from "lucide-react";

import {
    createAssignment,
    type CreateAssignmentPayload,
} from "../../services/trainer/trainer.service";
import { useTrainerAuthStore } from "../../stores/trainerAuthStore";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const assignmentSchema = z
    .object({
        title: z
            .string()
            .trim()
            .min(1, "Assignment title is required")
            .max(150, "Title cannot exceed 150 characters"),

        description: z.string().optional(),

        startDate: z.string().optional(),

        dueDate: z.string().optional(),

        fileUrl: z
            .string()
            .trim()
            .refine(
                (value) =>
                    value === "" || z.url().safeParse(value).success,
                "Enter a valid URL"
            )
            .optional(),

    })
    .superRefine((data, ctx) => {
        if (
            data.startDate &&
            data.dueDate &&
            data.dueDate < data.startDate
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["dueDate"],
                message: "Due date cannot be before the start date",
            });
        }
    });

type AssignmentFormValues = z.infer<typeof assignmentSchema>;

const initialValues: AssignmentFormValues = {
    title: "",
    description: "",
    startDate: "",
    dueDate: "",
    fileUrl: "http://asdsadsadsa",

};

export default function CreateAssignment() {
    const navigate = useNavigate()
    const [successMessage, setSuccessMessage] = useState("");
    const [serverError, setServerError] = useState("");

    const { trainer } = useTrainerAuthStore((state) => state);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<AssignmentFormValues>({
        resolver: zodResolver(assignmentSchema),
        defaultValues: initialValues,
    });

    const onSubmit = async (values: AssignmentFormValues) => {
        setSuccessMessage("");
        setServerError("");

        const payload: CreateAssignmentPayload = {
            title: values.title.trim(),
            description: values.description?.trim() || null,
            startDate: values.startDate
                ? new Date(values.startDate).toISOString()
                : null,
            dueDate: values.dueDate
                ? new Date(values.dueDate).toISOString()
                : null,
            fileUrl: values.fileUrl?.trim() || null,
            createdBy: trainer._id
        };

        try {
            await createAssignment(payload);

            setSuccessMessage("Assignment created successfully.");
            reset(initialValues);

            toast.success('Assignment created successfully.');

            navigate("/trainer/assignment")
        } catch (error: unknown) {
            const message =
                typeof error === "object" &&
                    error !== null &&
                    "response" in error
                    ? (
                        error as {
                            response?: {
                                data?: { message?: string };
                            };
                        }
                    ).response?.data?.message
                    : undefined;

            setServerError(
                message || "Unable to create assignment. Please try again."
            );
        }
    };

    const inputClass =
        "mt-2 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

    const labelClass = "text-sm font-medium text-slate-700";

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl">
                {/* Header */}
                <div className="mb-8">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                        <FileText size={24} />
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        Create assignment
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Create an assignment and set the schedule for your students.
                    </p>
                </div>

                {/* Form */}
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                    <div className="space-y-6 p-5 sm:p-8">
                        {successMessage && (
                            <div
                                role="status"
                                className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
                            >
                                {successMessage}
                            </div>
                        )}

                        {serverError && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                {serverError}
                            </div>
                        )}

                        {/* Title */}
                        <div>
                            <label htmlFor="title" className={labelClass}>
                                Assignment title <span className="text-red-500">*</span>
                            </label>

                            <input
                                id="title"
                                type="text"
                                placeholder="e.g. Introduction to React"
                                maxLength={150}
                                {...register("title")}
                                className={inputClass}
                            />

                            {errors.title && (
                                <p className="mt-1.5 text-sm text-red-600">
                                    {errors.title.message}
                                </p>
                            )}
                        </div>

                        {/* Description */}
                        <div>
                            <label htmlFor="description" className={labelClass}>
                                Description
                            </label>

                            <textarea
                                id="description"
                                rows={5}
                                placeholder="Describe the assignment, requirements, and instructions..."
                                {...register("description")}
                                className={`${inputClass} resize-y`}
                            />

                            <p className="mt-1.5 text-xs text-slate-400">
                                Provide clear instructions for students.
                            </p>
                        </div>

                        {/* Schedule */}
                        <div>
                            <div className="mb-4 flex items-center gap-2">
                                <CalendarDays size={18} className="text-indigo-600" />
                                <h2 className="font-semibold text-slate-900">
                                    Assignment schedule
                                </h2>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="startDate" className={labelClass}>
                                        Start date
                                    </label>

                                    <input
                                        id="startDate"
                                        type="date"
                                        {...register("startDate")}
                                        className={inputClass}
                                    />

                                    {errors.startDate && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.startDate.message}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="dueDate" className={labelClass}>
                                        Due date
                                    </label>

                                    <input
                                        id="dueDate"
                                        type="date"
                                        {...register("dueDate")}
                                        className={inputClass}
                                    />

                                    {errors.dueDate && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.dueDate.message}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <p className="mt-2 text-xs text-slate-400">
                                Both dates are optional.
                            </p>
                        </div>

                        {/* File URL */}
                        <div>
                            <label htmlFor="fileUrl" className={labelClass}>
                                Reference file URL
                            </label>

                            <div className="relative">
                                <LinkIcon
                                    size={18}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="fileUrl"
                                    type="url"
                                    placeholder="https://example.com/resources.pdf"
                                    {...register("fileUrl")}
                                    className={`${inputClass} pl-10`}
                                />
                            </div>

                            {errors.fileUrl && (
                                <p className="mt-1.5 text-sm text-red-600">
                                    {errors.fileUrl.message}
                                </p>
                            )}

                            <p className="mt-1.5 text-xs text-slate-400">
                                Add a link to a document or learning resource.
                            </p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-8">
                        <button
                            type="button"
                            onClick={() => {
                                reset(initialValues);
                                setSuccessMessage("");
                                setServerError("");
                            }}
                            disabled={isSubmitting}
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <RotateCcw size={16} />
                            Reset
                        </button>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting ? (
                                <>
                                    <LoaderCircle size={17} className="animate-spin" />
                                    Creating...
                                </>
                            ) : (
                                <>
                                    <Plus size={18} />
                                    Create assignment
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
