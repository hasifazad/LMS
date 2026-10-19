
import React, { useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import certificate from '../../assets/certificate.png'
import { useAuthStore } from "../../stores/authStore";
import { Navigate } from "react-router-dom";
import { useStudentAuthStore } from "../../stores/studentAuthStore";

type CertificateProps = {
    studentName?: string;
    courseName?: string;
    issuedDate?: string;
    certificateId?: string;
    instructorName?: string;
};


const Certificate: React.FC<CertificateProps> = ({
    studentName = "Hasif Azad",
    courseName = "MERN Stack Development",
    issuedDate = "22 May 2026",
    certificateId = "CERT-2026-001",
    instructorName = "Job Junction",
}) => {
    const certificateRef = useRef<HTMLDivElement>(null);


    const { student: user, logout } = useStudentAuthStore();

    const isCompleted = user?.status === "completed";

    const downloadCertificate = async () => {
        if (!certificateRef.current) return;

        const canvas = await html2canvas(certificateRef.current, {
            scale: 2,
            useCORS: true,
        });

        const imgData = canvas.toDataURL("image/png");

        const pdf = new jsPDF({
            orientation: "landscape",
            unit: "px",
            format: [canvas.width, canvas.height],
        });

        pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);

        pdf.save(`${studentName}-certificate.pdf`);
    };


    if (!user) {
        return (
            <Navigate to={'/student/login'} />
        )
    }

    return (
        <div
            className="flex flex-col items-center gap-6 p-6 min-h-screen"
            style={{ backgroundColor: "#f3f4f6" }}
        >
            {/* Certificate */}
            <div className="relative w-full max-w-[1100px] aspect-[1100/780]">
                <div
                    ref={certificateRef}
                    className={`relative w-full h-full ${!isCompleted ? "blur-sm select-none" : ""
                        }`}
                >
                    {/* Background Template */}
                    <img
                        src={certificate}
                        alt="Certificate"
                        className="absolute inset-0 w-full h-full"
                    />

                    {/* Student Name */}
                    <h1 className="absolute top-[35.9%] left-1/2 -translate-x-1/2 text-5xl font-normal font-serif italic">
                        {user?.firstName} {user?.lastName}
                    </h1>

                    {/* Course */}
                    <p className="absolute top-[51.3%] left-1/2 -translate-x-1/2 text-2xl">
                        {courseName}
                    </p>
                </div>

                {/* Locked Certificate Overlay */}
                {!isCompleted && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-lg bg-white/40 p-6 text-center">
                        <div className="rounded-full bg-white p-4 shadow-md">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-10 w-10 text-yellow-600"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 15v2m-6 4h12a2 2 0 002-2v-7a2 2 0 00-2-2H6a2 2 0 00-2 2v7a2 2 0 002 2zm10-11V7a4 4 0 00-8 0v4h8z"
                                />
                            </svg>
                        </div>

                        <h2 className="mt-4 text-2xl font-bold text-gray-900">
                            Certificate Locked
                        </h2>

                        <p className="mt-2 max-w-md text-gray-700">
                            Complete your course to unlock and download your certificate.
                        </p>
                    </div>
                )}
            </div>

            {/* Download Button */}
            <button
                onClick={downloadCertificate}
                disabled={!isCompleted}
                className={`rounded-xl px-8 py-3 text-lg font-semibold text-white shadow-lg transition-all ${isCompleted
                    ? "bg-yellow-600 hover:bg-yellow-700"
                    : "cursor-not-allowed bg-gray-400 opacity-70"
                    }`}
            >
                {isCompleted ? "Download Certificate" : "Certificate Locked"}
            </button>
        </div>
    );
};

export default Certificate;