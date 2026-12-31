import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import axiosInstance from "../helpers/axiosInstance";
import ChatBox from "./ChatBox";
import { onChat } from "../helpers/chatSocket";
import { DOC_BASE_URL } from "../api";

const formatTime = (value) => {
    if (!value) return "";
    const d = new Date(value.replace(" ", "T"));
    if (isNaN(d)) return "";
    return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
};

export default function DoctorChatPanel({ doctorId: doctorIdProp }) {
    const doctorId = doctorIdProp || localStorage.getItem("user_id");
    const [patients, setPatients] = useState([]);
    const [patientLoader, setPatientLoader] = useState(false);
    const [selectedPatientId, setSelectedPatientId] = useState("");

    const fetchPatients = async (showLoader = false) => {
        try {
            if (showLoader) setPatientLoader(true);
            const formdata = new FormData();
            formdata.append("doctor_id", doctorId);
            const response = await axiosInstance.post("doctor_chat_patients", formdata);
            if (response.data.status === "success") {
                setPatients(response.data.data || []);
            } else {
                setPatients([]);
            }
        } catch (err) {
            if (showLoader) {
                setPatients([]);
                toast.error(err?.response?.data?.message || "Patient list fetch failed");
            }
        } finally {
            if (showLoader) setPatientLoader(false);
        }
    };

    // const handlePatientClick = async (patientId) => {
    //     setSelectedPatientId(String(patientId));

    //     try {
    //         const formdata = new FormData();
    //         formdata.append("doctor_id", doctorId);
    //         formdata.append("patient_id", patientId);
    //         formdata.append('viewer_type', 'doctor');

    //         const response = await axiosInstance.post(
    //             "mark_doctor_chat_read",
    //             formdata
    //         );

    //         if (response.data.status === "success") {
    //             // Selected patient ka unread count zero
    //             setPatients((prev) =>
    //                 prev.map((p) =>
    //                     String(p.id) === String(patientId)
    //                         ? { ...p, unread_count: 0 }
    //                         : p
    //                 )
    //             );
    //         }
    //     } catch (err) {
    //         toast.error(
    //             err?.response?.data?.message || "Unable to mark messages as read"
    //         );
    //     }
    // };

    const handlePatientClick = (patientId) => {
        setSelectedPatientId(String(patientId));
        setPatients((prev) =>
            prev.map((p) => (String(p.id) === String(patientId) ? { ...p, unread_count: 0 } : p))
        );
    };
    // useEffect(() => {
    //     if (!doctorId) return;
    //     fetchPatients(true);
    //     const timer = setInterval(() => fetchPatients(false), 5000);
    //     return () => clearInterval(timer);
    // }, [doctorId]);
    
    useEffect(() => {
    if (!doctorId) return;
    fetchPatients(true);
    return onChat((d) => {
        if (["authed", "chat:new", "chat:read"].includes(d.event)) fetchPatients(false);
    });
}, [doctorId]);

    const selectedPatient = patients.find((p) => String(p.id) === String(selectedPatientId));
    const totalUnread = patients.reduce(
        (sum, p) =>
            String(p.id) === String(selectedPatientId) ? sum : sum + Number(p.unread_count || 0),
        0
    );

    return (
        <div className="card shadow-sm mb-4">
            <div className="card-header bg-body-secondary mt-2 d-flex justify-content-between align-items-center">
                <span className="fw-semibold">Patient Chat</span>
                {totalUnread > 0 && <span className="badge bg-success">{totalUnread} new</span>}
            </div>
            <div className="card-body">
                <div className="row g-3">
                    {/* Left: patient list */}
                    <div className="col-md-4">
                        <div
                            className="bg-white rounded-4 shadow-sm border overflow-hidden"
                            style={{ height: 470 }}
                        >
                            {/* Header */}
                            <div className="px-3 py-3 border-bottom bg-light">
                                <h5 className="mb-1 fw-bold">Messages</h5>
                                <small className="text-secondary">
                                    Your patient conversations
                                </small>
                            </div>

                            {/* Patient List */}
                            <div
                                className="p-2"
                                style={{
                                    height: 395,
                                    overflowY: "auto"
                                }}
                            >
                                {patientLoader ? (
                                    <div className="text-center py-5">
                                        <span className="spinner-border spinner-border-sm text-primary me-2"></span>
                                        <span className="text-secondary">
                                            Loading patients...
                                        </span>
                                    </div>
                                ) : patients.length === 0 ? (
                                    <div className="text-center py-5">
                                        <div className="mb-2">
                                            <i className="bi bi-chat-dots fs-1 text-secondary"></i>
                                        </div>
                                        <div className="fw-semibold">
                                            No patients found
                                        </div>
                                        <small className="text-secondary">
                                            Your conversations will appear here.
                                        </small>
                                    </div>
                                ) : (
                                    patients.map((p) => {
                                        const isActive =
                                            String(p.id) === String(selectedPatientId);

                                        const unread = isActive
                                            ? 0
                                            : Number(p.unread_count || 0);

                                        return (
                                            <button
                                                key={p.id}
                                                type="button"
                                                onClick={() => handlePatientClick(p.id)}
                                                className={`w-100 border-0 rounded-3 p-3 mb-2 d-flex align-items-center gap-3 text-start ${isActive
                                                    ? "bg-primary text-white shadow-sm"
                                                    : "bg-white text-dark"
                                                    }`}
                                                style={{
                                                    transition: "all 0.2s ease",
                                                    cursor: "pointer"
                                                }}
                                            >
                                                {/* Patient Profile Photo */}
                                                <div
                                                    className="rounded-circle overflow-hidden flex-shrink-0 border"
                                                    style={{
                                                        width: 45,
                                                        height: 45,
                                                        backgroundColor: "#e9ecef"
                                                    }}
                                                >
                                                    {p.view_photo ? (
                                                        <img
                                                            src={`${DOC_BASE_URL}${p.photo}`}
                                                            alt={p.name}
                                                            className="w-100 h-100"
                                                            style={{ objectFit: "cover" }}
                                                        />
                                                    ) : (
                                                        <div className="w-100 h-100 d-flex align-items-center justify-content-center fw-bold text-primary">
                                                            {p.name?.trim()?.charAt(0)?.toUpperCase() || "P"}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Patient Details */}
                                                <div className="flex-grow-1 overflow-hidden">
                                                    <div className="d-flex justify-content-between align-items-center gap-2">
                                                        <span className="fw-semibold text-truncate">
                                                            {p.name?.trim()}
                                                        </span>

                                                        {p.last_message_at && (
                                                            <small
                                                                className={`flex-shrink-0 ${isActive
                                                                    ? "text-white-50"
                                                                    : "text-secondary"
                                                                    }`}
                                                                style={{ fontSize: 11 }}
                                                            >
                                                                {formatTime(p.last_message_at)}
                                                            </small>
                                                        )}
                                                    </div>

                                                    <div className="d-flex justify-content-between align-items-center gap-2 mt-1">
                                                        <small
                                                            className={`text-truncate ${isActive
                                                                ? "text-white-50"
                                                                : unread > 0
                                                                    ? "text-dark fw-semibold"
                                                                    : "text-secondary"
                                                                }`}
                                                        >
                                                            {p.last_message || "Start a conversation"}
                                                        </small>

                                                        {unread > 0 && (
                                                            <span className="badge rounded-pill bg-success flex-shrink-0">
                                                                {unread}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>


                    {/* Right: chat */}
                    <div className="col-md-8">
                        {selectedPatientId ? (
                            <ChatBox
                                doctorId={doctorId}
                                patientId={selectedPatientId}
                                myRole="doctor"
                                senderId={doctorId}
                                title={`Chat with ${selectedPatient?.name?.trim() || "Patient"}`}
                            />
                        ) : (
                            <div className="text-body-secondary border rounded p-5 text-center">
                                Select at least one patient for comunication
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}