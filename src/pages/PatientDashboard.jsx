import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FileText, Pill, MessageCircle, ShieldCheck, Stethoscope, Phone, Mail, MapPin } from "lucide-react";
import axiosInstance from "../helpers/axiosInstance";
import Loader from "../components/Loader";
import ChatBox from "../components/ChatBox";
import { onChat } from "../helpers/chatSocket";
import { DOC_BASE_URL } from "../api";

const parseDate = (v) => (v ? new Date(String(v).replace(" ", "T")) : null);

const formatDate = (v) => {
    const d = parseDate(v);
    if (!d || isNaN(d)) return "-";
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const formatDateTime = (v) => {
    const d = parseDate(v);
    if (!d || isNaN(d)) return "-";
    return d.toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
};

const getInsurance = (start, end) => {
    const s = parseDate(start), e = parseDate(end);
    if (!s || !e) return { label: "No insurance", cls: "text-bg-secondary" };
    const now = new Date();
    if (now < s) return { label: "Upcoming", cls: "text-bg-info" };
    if (now > e) return { label: "Expired", cls: "text-bg-danger" };
    return { label: "Active", cls: "text-bg-success" };
};

const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
};

const IconBox = ({ children }) => (
    <div className="icon-box rounded-3 bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0">
        {children}
    </div>
);

const Empty = ({ text }) => (
    <div className="text-center text-body-secondary py-5">{text}</div>
);

export default function PatientDashboard() {
    const navigate = useNavigate();
    const id = localStorage.getItem("user_id");
    const role = localStorage.getItem("user_role");

    const [p, setP] = useState(null);
    const [loading, setLoading] = useState(true);
    const [prescriptions, setPrescriptions] = useState([]);
    const [reports, setReports] = useState([]);
    const [tab, setTab] = useState("rx");
    const [totalUnread, setTotalUnread] = useState(0);

    const tabRef = useRef(tab);
    tabRef.current = tab;

    const post = (url, fields) => {
        const fd = new FormData();
        Object.entries(fields).forEach(([k, v]) => fd.append(k, v));
        return axiosInstance.post(url, fd);
    };

    // useEffect(() => {
    //     if (!id || role !== "3") {
    //         navigate("/login", { replace: true });
    //         return;
    //     }
    //     (async () => {
    //         try {
    //             const res = await post("patient_view", { id });
    //             if (res.data.status === "success") setP(res.data.data);
    //             else toast.error(res.data.message);
    //         } catch (err) {
    //             toast.error(err?.response?.data?.message || "Something went wrong. Please try again");
    //         } finally {
    //             setLoading(false);
    //         }
    //     })();
    // }, [id]);

    useEffect(() => {
    if (!id || role !== "3") {
        navigate("/login", { replace: true });
        return;
    }
    (async () => {
        try {
            const res = await post("patient_view", { id });
            if (res.data.status === "success") setP(res.data.data);
            else toast.error(res.data.message);
        } catch (err) {
            toast.error(err?.response?.data?.message || "Something went wrong. Please try again");
        } finally {
            setLoading(false);
        }
    })();
}, [id]);

    useEffect(() => {
    if (!p?.doctor_id) return;
    fetchUnreadCount();

    return onChat((d) => {
        if (d.event === "authed") fetchUnreadCount();

        if (d.event === "chat:new" && d.message.sender_type === "doctor") {
            if (tabRef.current !== "chat") {
                setTotalUnread((n) => n + 1);
                toast.info("New message from your doctor");
            }
        }
        if (d.event === "chat:read" && d.reader === "patient") setTotalUnread(0);
    });
}, [p?.id, p?.doctor_id]);

    const fetchUnreadCount = async () => {
        if (!p?.doctor_id) return;

        try {
            const res = await post("chat_notification", {
                doctor_id: p.doctor_id,
                patient_id: p.id,
                viewer_type: "patient",
            });

            if (res.data.status === "success") {
                setTotalUnread(
                    Number(res.data.total_unread_chat_count) || 0
                );
            }
        } catch (err) {
            console.log("Unread count error:", err);
        }
    };
    // useEffect(() => {
    //     if (!p?.doctor_id) return;

    //     fetchUnreadCount();

    //     const timer = setInterval(() => {
    //         fetchUnreadCount();
    //     }, 5000);

    //     return () => clearInterval(timer);
    // }, [p?.id, p?.doctor_id]);
//     useEffect(() => {
//     if (!p?.doctor_id) return;
//     fetchUnreadCount();
//     const timer = setInterval(() => { fetchUnreadCount(); }, 5000);
//     return () => clearInterval(timer);
// }, [p?.id, p?.doctor_id]);

useEffect(() => {
    if (!p?.doctor_id) return;
    fetchUnreadCount();   // sirf ek baar

    return onChat((d) => {
        if (d.event === "authed") fetchUnreadCount();

        if (d.event === "chat:new" && d.message.sender_type === "doctor") {
            if (tabRef.current !== "chat") {
                setTotalUnread((n) => n + 1);
                toast.info("New message from your doctor");
            }
        }
        if (d.event === "chat:read" && d.reader === "patient") setTotalUnread(0);
    });
}, [p?.id, p?.doctor_id]);

    useEffect(() => {
        if (!p?.doctor_id) return;
        const base = { patient_id: p.id, doctor_id: p.doctor_id };
        post("patient_prescription_list", base)
            .then((r) => setPrescriptions(r.data.status === "success" ? r.data.data || [] : []))
            .catch(() => setPrescriptions([]));
        post("patient_report_file_list", base)
            .then((r) => setReports(r.data.status === "success" ? r.data.data || [] : []))
            .catch(() => setReports([]));
    }, [p?.id, p?.doctor_id]);

    // const handleChatClick = async () => {
    //     try {
    //         const formdata = new FormData();

    //         formdata.append("doctor_id", p.doctor_id);
    //         formdata.append("patient_id", p.id);
    //         formdata.append("viewer_type", "patient");

    //         const response = await axiosInstance.post(
    //             "mark_doctor_chat_read",
    //             formdata
    //         );

    //         if (response.data.status === "success") {
    //             setTotalUnread(0);
    //             setTab("chat");
    //         } else {
    //             toast.error(response.data.message || "Something went wrong");
    //         }
    //     } catch (err) {
    //         toast.error(
    //             err?.response?.data?.message || "Unable to open chat"
    //         );
    //     }
    // };

    const handleChatClick = () => {
    setTab("chat");
    setTotalUnread(0);   
};

    if (loading) return <Loader />;
    if (!p) return <div className="container py-5 text-center text-body-secondary">No patient data found.</div>;

    const insurance = getInsurance(p.insurancestartdate, p.insuranceEnddate);
    const name = p.name?.trim() || "Patient";
    const doctorName = p.doctor_name || (p.doctor_id ? `Doctor #${p.doctor_id}` : "Not assigned");

    const tabs = [
        { key: "rx", label: `Prescriptions (${prescriptions.length})`, icon: <Pill size={17} /> },
        { key: "reports", label: `Reports (${reports.length})`, icon: <FileText size={17} /> },
        { key: "chat", label: "Chat with doctor", icon: <MessageCircle size={17} /> },
    ];

    const stats = [
        { icon: <Stethoscope size={20} />, value: doctorName, label: "Your doctor" },
        { icon: <Pill size={20} />, value: prescriptions.length, label: "Prescriptions" },
        { icon: <FileText size={20} />, value: reports.length, label: "Reports uploaded" },
        { icon: <ShieldCheck size={20} />, value: insurance.label, label: "Insurance" },
    ];

    return (
        <div className="pd-page bg-body-tertiary pb-5">
            <div className="container">
                {/* Hero */}
                <div className="bg-primary text-white rounded-4 p-4 mb-4">
                    <div className="d-flex flex-wrap align-items-center gap-3">
                        <img
                            className="pd-avatar rounded-circle border border-3 border-white bg-light"
                            src={`${DOC_BASE_URL}${p.photo}`}
                            alt={name}
                            onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src =
                                    "data:image/svg+xml;utf8," +
                                    encodeURIComponent(
                                        `<svg xmlns='http://www.w3.org/2000/svg' width='84' height='84'><rect width='84' height='84' fill='#dee2e6'/><text x='50%' y='54%' font-size='36' text-anchor='middle' dominant-baseline='middle' fill='#6c757d'>${name.charAt(0).toUpperCase()}</text></svg>`
                                    );
                            }}
                        />
                        <div className="flex-grow-1">
                            <div className="opacity-75">{greeting()}</div>
                            <h1 className="h3 mb-1">{name}</h1>
                            <div className="opacity-75 small">
                                {p.gender} &bull; {p.age} years &bull; Order No: {p.order_no}
                            </div>
                        </div>
                        <button
                            type="button"
                            className="btn btn-light fw-semibold d-flex align-items-center gap-2"
                            onClick={handleChatClick}
                        >
                            <span className="position-relative d-inline-flex">
                                <MessageCircle size={20} />

                                {totalUnread > 0 && (
                                    <span
                                        className="position-absolute badge rounded-pill bg-danger"
                                        style={{
                                            top: "-9px",
                                            right: "-10px",
                                            fontSize: "10px",
                                            minWidth: "17px",
                                        }}
                                    >
                                        {totalUnread > 99 ? "99+" : totalUnread}
                                    </span>
                                )}
                            </span>

                            Message my doctor
                        </button>
                    </div>
                </div>

                {/* Stats */}
                <div className="row g-3 mb-4">
                    {stats.map((s) => (
                        <div className="col-6 col-lg-3" key={s.label}>
                            <div className="card border-0 shadow-sm rounded-4 h-100">
                                <div className="card-body d-flex align-items-center gap-3">
                                    <IconBox>{s.icon}</IconBox>
                                    <div className="min-w-0">
                                        <div className="fw-bold text-truncate">{s.value}</div>
                                        <div className="small text-body-secondary">{s.label}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="row g-4">
                    {/* Side: details + insurance */}
                    <div className="col-lg-4 order-lg-2">
                        <div className="card border-0 shadow-sm rounded-4 mb-4">
                            <div className="card-body">
                                <h2 className="h6 fw-bold mb-3">My details</h2>
                                <div className="d-flex gap-3 mb-3">
                                    <Mail size={18} className="mt-1 flex-shrink-0 text-primary" />
                                    <div><div className="small text-body-secondary">Email</div><div className="text-break">{p.email || "-"}</div></div>
                                </div>
                                <div className="d-flex gap-3 mb-3">
                                    <Phone size={18} className="mt-1 flex-shrink-0 text-primary" />
                                    <div><div className="small text-body-secondary">Phone</div><div>{p.phone || "-"}</div></div>
                                </div>
                                <div className="d-flex gap-3">
                                    <MapPin size={18} className="mt-1 flex-shrink-0 text-primary" />
                                    <div><div className="small text-body-secondary">Address</div><div className="text-break">{p.address || "-"}</div></div>
                                </div>
                            </div>
                        </div>

                        <div className="card border-0 shadow-sm rounded-4">
                            <div className="card-body">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h2 className="h6 fw-bold mb-0">Insurance</h2>
                                    <span className={`badge ${insurance.cls}`}>{insurance.label}</span>
                                </div>
                                <div className="row g-3">
                                    <div className="col-6"><div className="small text-body-secondary">Company</div><div>{p.companyname || "-"}</div></div>
                                    <div className="col-6"><div className="small text-body-secondary">Plan</div><div>{p.plan_name || "-"}</div></div>
                                    <div className="col-6"><div className="small text-body-secondary">Starts</div><div>{formatDate(p.insurancestartdate)}</div></div>
                                    <div className="col-6"><div className="small text-body-secondary">Ends</div><div>{formatDate(p.insuranceEnddate)}</div></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main: tabs */}
                    <div className="col-lg-8 order-lg-1">
                        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                            <div className="card-header bg-white pt-3 border-0">
                                <ul className="nav nav-tabs card-header-tabs flex-nowrap overflow-auto" role="tablist">
                                    {tabs.map((t) => (
                                        <li className="nav-item" key={t.key}>
                                            <button
                                                type="button"
                                                role="tab"
                                                aria-selected={tab === t.key}
                                                className={`nav-link d-flex align-items-center gap-2 text-nowrap ${tab === t.key ? "active fw-semibold" : ""}`}
                                                onClick={() => {
                                                    if (t.key === "chat") {
                                                        handleChatClick();
                                                    } else {
                                                        setTab(t.key);
                                                    }
                                                }}
                                            >
                                                {t.icon} {t.label}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="card-body">
                                {tab === "chat" && (
                                    p.doctor_id ? (
                                        <ChatBox
                                            doctorId={p.doctor_id}
                                            patientId={p.id}
                                            myRole="patient"
                                            //senderId={p.id}
                                            title={`Chat with ${doctorName}`}

                                        />
                                    ) : (
                                        <Empty text="No doctor is assigned to you yet. Chat opens once a doctor is assigned." />
                                    )
                                )}

                                {tab === "rx" && (
                                    prescriptions.length === 0 ? (
                                        <Empty text="No prescriptions yet. Your doctor's notes will appear here." />
                                    ) : (
                                        <ul className="list-group list-group-flush">
                                            {prescriptions.map((item) => (
                                                <li className="list-group-item d-flex gap-3 px-0" key={item.id}>
                                                    <IconBox><Pill size={18} /></IconBox>
                                                    <div className="flex-grow-1">
                                                        <div className="text-break pre-wrap">{item.prescription_text}</div>
                                                        <small className="text-body-secondary">{formatDateTime(item.created_at)}</small>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )
                                )}

                                {tab === "reports" && (
                                    reports.length === 0 ? (
                                        <Empty text="No reports uploaded yet." />
                                    ) : (
                                        <div className="list-group list-group-flush">
                                            {reports.map((item, i) => (
                                                <a
                                                    key={item.id}
                                                    href={item.view_report_file}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="list-group-item list-group-item-action d-flex align-items-center gap-3 px-0"
                                                >
                                                    <IconBox><FileText size={18} /></IconBox>
                                                    <div className="min-w-0">
                                                        <div className="fw-semibold text-truncate">{item.report_title || `Report ${i + 1}`}</div>
                                                        <small className="text-body-secondary">{formatDateTime(item.created_at)}</small>
                                                    </div>
                                                </a>
                                            ))}
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}