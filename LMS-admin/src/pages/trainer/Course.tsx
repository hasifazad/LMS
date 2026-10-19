import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import toast from "react-hot-toast";

import { getCourses } from "../../services/trainer/trainer.service";
import type { Course } from "../../services/trainer/trainer.service";
import { useTrainerAuthStore } from "../../stores/trainerAuthStore";

const CourseList = () => {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);

    const trainer = useTrainerAuthStore(
        (state) => state.trainer
    );

    useEffect(() => {
        const loadCourses = async () => {
            try {
                const data = await getCourses(trainer._id);
                console.log(data);

                setCourses(data);
            } catch (error) {
                console.error("Failed to fetch courses:", error);
                toast.error("Failed to load courses");
            } finally {
                setLoading(false);
            }
        };

        loadCourses();
    }, []);

    if (loading) {
        return (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                    <div
                        key={index}
                        className="h-96 animate-pulse rounded-xl border border-gray-200 bg-gray-100"
                    />
                ))}
            </div>
        );
    }

    if (courses.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <BookOpen size={40} className="text-gray-400" />
                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                    No courses available
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                    Courses will appear here once they are added.
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {courses.map((course) => (
                <CourseCard
                    key={course._id}
                    course={course}
                    onClick={(selectedCourse) => {
                        console.log("Selected course:", selectedCourse._id);
                    }}
                />
            ))}
        </div>
    );
};

export default CourseList;


interface CourseCardProps {
    course: Course;
    onClick?: (course: Course) => void;
}

const CourseCard = ({ course, onClick }: CourseCardProps) => {
    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
            <div className="h-44 overflow-hidden bg-gray-100">
                {course.image ? (
                    <img
                        src={course.image}
                        alt={course.courseName}
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center">
                        <BookOpen size={44} className="text-gray-400" />
                    </div>
                )}
            </div>

            <div className="p-5">
                <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                    {course.courseCode}
                </span>

                <h3 className="mt-3 line-clamp-2 text-lg font-semibold text-gray-900">
                    {course.courseName}
                </h3>

                <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-gray-500">
                    {course.description}
                </p>

                <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                    <Clock size={16} />
                    <span>{course.duration} days</span>
                    <span className="mx-1 text-gray-300">|</span>
                    <BookOpen size={16} />
                    <span>{course.modules?.length ?? 0} modules</span>
                </div>

                <button
                    type="button"
                    onClick={() => onClick?.(course)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-800 transition hover:border-gray-900 hover:bg-gray-900 hover:text-white"
                >
                    View Course
                    <ArrowRight size={16} />
                </button>
            </div>
        </div>
    );
};

