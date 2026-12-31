import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axiosInstance from "../helpers/axiosInstance";
import Loader from "../components/Loader";
import { FileText, Trash2, X, Pencil, Check } from "lucide-react";
import ChatBox from "../components/ChatBox";
import { DOC_BASE_URL } from "../api";
const formatDate = (value) => {
    if (!value) return "-";
    const d = new Date(value.replace(" ", "T"));
    if (isNaN(d)) return value;
    return d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatDateTime = (value) => {
    if (!value) return "-";
    const d = new Date(value.replace(" ", "T"));
    if (isNaN(d)) return value;
    return d.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const splitMedicines = (text) =>
    (text || "").split(/[,\n]/).map((m) => m.trim()).filter(Boolean);

const getInsuranceStatus = (start, end) => {
    if (!start || !end) return { label: "No insurance", cls: "bg-secondary" };
    const now = new Date();
    const s = new Date(start.replace(" ", "T"));
    const e = new Date(end.replace(" ", "T"));
    if (now < s) return { label: "Upcoming", cls: "bg-info text-dark" };
    if (now > e) return { label: "Expired", cls: "bg-danger" };
    return { label: "Active", cls: "bg-success" };
};

// Reusable label/value row
const InfoItem = ({ label, value, icon }) => (
    <div className="col-sm-6 col-lg-4">
        <div className="text-body-secondary small mb-1">
            {icon && <i className={`bi ${icon} me-1`}></i>}
            {label}
        </div>
        <div className="fw-semibold text-break">{value || "-"}</div>
    </div>
);

const declarationOptions = [
    { value: "information", label: "All information is true and correct." },
    { value: "documents", label: "All documents submitted are genuine." },
    { value: "insurance", label: "I agree to the insurance terms and conditions." },
    { value: "consent", label: "I authorize the hospital to use my information." },
];
const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function PatientviewPage() {
    const location = useLocation();
    const navigate = useNavigate();

    const id = location?.state?.id;
    const doctor_id = location?.state?.doctor_id;
    const [patientdata, setPatientData] = useState(null);
    const [loder, setLoder] = useState(false);
    const [prescriptionLoder, setPrescriptionLoder] = useState(false);
    const [prescriptionData, setPrescriptionData] = useState([]);
    const [reportFileLoder, setReportFileLoder] = useState(false);
    const [reportFileData, setReportFileData] = useState([]);
    const [deletingReportId, setDeletingReportId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const role = localStorage.getItem('user_role');

    // Prescription (dava) box
    const [prescription, setPrescription] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [reportFiles, setReportFiles] = useState([]);
    const [reportUploading, setReportUploading] = useState(false);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState("");
    const [savingTitleId, setSavingTitleId] = useState(null);
    const [reportGenerating, setReportGenerating] = useState(false);

    const handleFileChange = (e) => {
        const newFiles = Array.from(e.target.files);
        setReportFiles((prev) => {
            // same naam aur size wali file dobara add na ho
            const unique = newFiles.filter(
                (nf) => !prev.some((pf) => pf.name === nf.name && pf.size === nf.size)
            );
            return [...prev, ...unique];
        });
        setFileInputKey((k) => k + 1); // taki wahi file dobara select ho sake
    };

    const removeReportFile = (index) => {
        setReportFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const handleEditStart = (item, index) => {
        setEditingId(item.id);
        setEditTitle(item.title || `Report ${index + 1}`);
    };

    const handleEditCancel = () => {
        setEditingId(null);
        setEditTitle("");
    };

    const handleTitleSave = async (item) => {
        if (!editTitle.trim()) {
            toast.error("Title is required");
            return;
        }

        try {
            setSavingTitleId(item.id);

            const formdata = new FormData();
            formdata.append("report_file_id", item.id);
            formdata.append("report_title", editTitle.trim());
            const response = await axiosInstance.post("save_image_title", formdata);

            if (response.data.status === "success") {
                toast.success(response.data.message || "Title updated successfully");
                setReportFileData((prev) =>
                    prev.map((r) =>
                        r.id === item.id ? { ...r, title: editTitle.trim() } : r
                    )
                );
                fetchReportFile();

                handleEditCancel();
            } else {
                toast.error(response.data.message || "Title update failed");
            }
        } catch (error) {
            console.log("Title Update Error:", error.response?.data);
            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Something went wrong"
            );
        } finally {
            setSavingTitleId(null);
        }
    };

    const handleReportUpload = async () => {
        if (reportFiles.length === 0) {
            toast.error("Please select at least one file.");
            return;
        }
        try {
            setReportUploading(true);
            // const uploadedPaths = [];
            // for (let i = 0; i < reportFiles.length; i++) {
            //     const uploadData = new FormData();
            //     uploadData.append("report", file);

            //     const presignedResponse = await axiosInstance.post(
            //         "patient_report_presignedurl",
            //         uploadData
            //     );

            //     if (presignedResponse.data.status !== "success") {
            //         throw new Error(
            //             presignedResponse.data.message || "Presigned URL generation failed"
            //         );
            //     }

            //     const {
            //         filePath,
            //         url,
            //         contentType
            //     } = presignedResponse.data;

            //     const s3Response = await fetch(url, {
            //         method: "PUT",
            //         headers: {
            //             "Content-Type": contentType || file.type
            //         },
            //         body: file
            //     });

            //     if (!s3Response.ok) {
            //         throw new Error(`S3 upload failed for ${file.name}`);
            //     }

            //     uploadedPaths[i] = filePath;

            // }
            const formdata = new FormData();

            formdata.append("patient_id", id);
            formdata.append("doctor_id", doctor_id);

            reportFiles.forEach((path, index) => {
                formdata.append(`reports[${index}]`, path);
            });

            const response = await axiosInstance.post(
                "patient_report_save",
                formdata
            );

            if (response.data.status === "success") {
                toast.success(
                    response.data.message || "Reports uploaded successfully"
                );

                setReportFiles([]);
                fetchReportFile();

            } else {
                toast.error(response.data.message || "Report save failed");
            }


        } catch (err) {
            toast.error(err?.response?.data?.message || "Something went wrong. Please try again");
        } finally {
            setReportUploading(false);
        }
    };

   
    const handlePrescriptionSubmit = async (e) => {
        e.preventDefault();
        if (!prescription.trim()) {
            toast.error("Please write the prescription first.");
            return;
        }
        try {
            setSubmitting(true);
            const formdata = new FormData();
            formdata.append("patient_id", id);
            formdata.append("doctor_id", doctor_id);
            formdata.append("prescription_text", prescription.trim());
            const response = await axiosInstance.post("prescription_save", formdata);
            if (response.data.status === "success") {
                toast.success(response.data.message || "Prescription saved successfully");
                await fetchprescription();
                setPrescription("");
            } else {
                toast.error(response.data.message);
            }
        } catch (err) {
            toast.error(
                err?.response?.data?.message ||
                "Something went wrong. Please try again"
            );
        } finally {
            setSubmitting(false);
        }
    };

    const fetchpatient = async () => {
        try {
            setLoder(true);
            const formdata = new FormData();
            formdata.append("id", id);
            const response = await axiosInstance.post("patient_view", formdata);
            if (response.data.status === "success") {
                setPatientData(response.data.data);
            } else {
                toast.error(response.data.message);
            }
        } catch (err) {
            toast.error(
                err?.response?.data?.message ||
                "Something went wrong. Please try again"
            );
        } finally {
            setLoder(false);
        }
    };

    const fetchprescription = async () => {
        try {
            setPrescriptionLoder(true);
            const formdata = new FormData();
            formdata.append("patient_id", id);
            formdata.append("doctor_id", doctor_id);
            const response = await axiosInstance.post("patient_prescription_list", formdata);
            if (response.data.status === "success") {
                setPrescriptionData(response.data.data || []);
            } else {
                setPrescriptionData([]);
                toast.error(response.data.message);
            }
        } catch (err) {
            setPrescriptionData([]);
            toast.error(err?.response?.data?.message || "Something went wrong. Please try again");
        } finally {
            setPrescriptionLoder(false);
        }
    };
    const fetchReportFile = async () => {
        try {
            setReportFileLoder(true);
            const formdata = new FormData();
            formdata.append("patient_id", id);
            formdata.append("doctor_id", doctor_id);
            const response = await axiosInstance.post("patient_report_file_list", formdata);
            if (response.data.status === "success") {
                setReportFileData(response.data.data || []);
            } else {
                setReportFileData([]);
                toast.error(response.data.message);
            }
        } catch (err) {
            setReportFileData([]);
            toast.error(err?.response?.data?.message || "Something went wrong. Please try again");
        } finally {
            setReportFileLoder(false);
        }
    };


    const handlePrescriptionDelete = async (prescriptionId, status) => {
        const newStatus = status === "1" ? "A" : "B";
        try {
            setDeletingId(prescriptionId);
            const formdata = new FormData();
            formdata.append("prescription_id", prescriptionId);
            formdata.append("status", newStatus);
            const response = await axiosInstance.post("patient_prescription_delete", formdata);
            if (response.data.status === "success") {
                toast.success(response.data.message || "Prescription deleted successfully");
                await fetchprescription();
            } else {
                toast.error(response.data.message);
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || "Something went wrong. Please try again");
        } finally {
            setDeletingId(null);
        }
    };
    const handleReportDelete = async (item) => {
        const newStatus = item.status === "1" ? "A" : "B";
        try {
            setDeletingReportId(item.id);
            const formdata = new FormData();
            formdata.append("report_file_id", item.id);
            formdata.append("status", newStatus);
            const response = await axiosInstance.post("patient_report_file_delete", formdata);
            if (response.data.status === "success") {
                toast.success(response.data.message || "Report deleted successfully");
                await fetchReportFile();
            } else {
                toast.error(response.data.message);
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || "Something went wrong. Please try again");
        } finally {
            setDeletingReportId(null);
        }
    };
    const handleGenerateReport = async () => {
        try {
            setReportGenerating(true);

            // const formdata = new FormData();
            // formdata.append("id", p.id);

            const response = await axiosInstance.post("patient_report", '');

            if (response.data.status === "success") {
                const reportUrl = response.data.url || response.data.data?.url;

                // if (reportUrl) {
                //     const link = document.createElement("a");
                //     link.href = reportUrl;
                //     link.target = "_blank";
                //     link.rel = "noopener noreferrer";
                //     //link.download = `Patient_Report_${p.id}.pdf`;
                //     document.body.appendChild(link);
                //     link.click();
                //     document.body.removeChild(link);

                //     toast.success("Report downloaded successfully");
                // } else {
                //     toast.error("Report URL not found");
                // }
                if (reportUrl) {
                    toast.success("Report generated successfully");
                    window.open(reportUrl, "_blank", "noopener,noreferrer");
                } else {
                    toast.error("Report URL not found");
                }
            } else {
                toast.error(response.data.message || "Report generate failed");
            }
        } catch (error) {
            console.log("Generate Report Error:", error.response?.data);
            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Something went wrong"
            );
        } finally {
            setReportGenerating(false);
        }
    };

    useEffect(() => {
        if (!id) {
            navigate("/patient_list", { replace: true });
            return;
        }
        fetchpatient();
        fetchprescription();
        fetchReportFile();
    }, [id]);

    if (loder) {
        return <Loader />;
    }

    if (!patientdata) {
        return (
            <div className="container py-5 text-center text-body-secondary">
                No patient data found.
            </div>
        );
    }

    const p = patientdata;
    const insurance = getInsuranceStatus(p.insurancestartdate, p.insuranceEnddate);
    const declarations = p.declaration
        ? p.declaration.split(",").map((d) => d.trim()).filter(Boolean)
        : [];

    return (
        <div className="container py-4">
            {/* Top bar */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <div>
                    <h2 className="h3 mb-0">Patient Details</h2>
                    <small className="text-body-secondary">
                        Order No: {p.order_no}
                    </small>
                </div>
                <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => navigate("/patient_list")}
                >
                    Back to list
                </button>
            </div>

            <div className="row g-4">
                {/* Left: profile card */}
                <div className="col-lg-4">
                    <div className="card shadow-sm h-100">
                        <div className="card-body text-center p-4">
                            <img
                                src={`${DOC_BASE_URL}${p.photo}`}
                                alt={p.name}
                                className="rounded-circle border border-3 mb-3"
                                style={{ width: 150, height: 150, objectFit: "cover" }}
                                onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src =
                                        "data:image/svg+xml;utf8," +
                                        encodeURIComponent(
                                            `<svg xmlns='http://www.w3.org/2000/svg' width='150' height='150'><rect width='150' height='150' fill='#dee2e6'/><text x='50%' y='54%' font-size='60' text-anchor='middle' dominant-baseline='middle' fill='#6c757d'>${(p.name || "?").trim().charAt(0).toUpperCase()}</text></svg>`
                                        );
                                }}
                            />
                            <h4 className="mb-1">{p.name?.trim()}</h4>
                            <p className="text-body-secondary mb-3">
                                {p.gender} &bull; {p.age} years
                            </p>

                            <span className={`badge ${insurance.cls} mb-3`}>
                                Insurance: {insurance.label}
                            </span>

                            <hr />

                            <div className="text-start small">
                                <div className="mb-2">
                                    <span className="text-body-secondary">Email</span>
                                    <div className="fw-semibold text-break">
                                        <a href={`mailto:${p.email}`} className="text-decoration-none">
                                            {p.email}
                                        </a>
                                    </div>
                                </div>
                                <div>
                                    <span className="text-body-secondary">Phone</span>
                                    <div className="fw-semibold">
                                        <a href={`tel:${p.phone}`} className="text-decoration-none">
                                            {p.phone}
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <hr />

                            {/* Generate Report Button */}
                            <button
                                type="button"
                                className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                                onClick={handleGenerateReport}
                                disabled={reportGenerating}
                            >
                                {reportGenerating ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm"></span>
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <FileText size={18} />
                                        Generate Patient Report
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right: details */}
                <div className="col-lg-8">
                    {/* Personal info */}
                    <div className="card shadow-sm mb-4">
                        <div className="card-header bg-body-tertiary fw-semibold">
                            Personal Information
                        </div>
                        <div className="card-body">
                            <div className="row g-3">
                                <InfoItem label="Full name" value={p.name?.trim()} />
                                <InfoItem label="Age" value={p.age} />
                                <InfoItem label="Gender" value={p.gender} />
                                <InfoItem
                                    label="Marital status"
                                    value={
                                        p.maritalstatus
                                            ? p.maritalstatus.charAt(0).toUpperCase() +
                                            p.maritalstatus.slice(1)
                                            : ""
                                    }
                                />
                                <InfoItem label="Address" value={p.address} />
                                <InfoItem label="Doctor ID" value={p.doctor_name} />
                            </div>
                        </div>
                    </div>

                    {/* Insurance info */}
                    <div className="card shadow-sm mb-4">
                        <div className="card-header bg-body-tertiary d-flex justify-content-between align-items-center">
                            <span className="fw-semibold">Insurance Details</span>
                            <span className={`badge ${insurance.cls}`}>{insurance.label}</span>
                        </div>
                        <div className="card-body">
                            <div className="row g-3">
                                <InfoItem label="Company" value={p.companyname} />
                                <InfoItem label="Plan" value={p.plan_name} />
                                <InfoItem label="Start date" value={formatDate(p.insurancestartdate)} />
                                <InfoItem label="End date" value={formatDate(p.insuranceEnddate)} />
                            </div>
                        </div>
                    </div>

                    {/* Declaration */}
                    <div className="card shadow-sm mb-4">
                        <div className="card-header bg-body-tertiary fw-semibold">
                            Declaration
                        </div>
                        <div className="card-body">
                            {declarations.length > 0 ? (
                                <ol className="list-group list-group-numbered">
                                    {declarations.map((d) => {
                                        const option = declarationOptions.find((o) => o.value === d);
                                        return (
                                            <li key={d} className="list-group-item">
                                                {option ? option.label : d}
                                            </li>
                                        );
                                    })}
                                </ol>
                            ) : (
                                <span className="text-body-secondary">No declaration given</span>
                            )}
                        </div>
                    </div>

                    {/* Upload Reports */}

                    <div className="card shadow-sm mb-4">
                        <div className="card-header bg-body-tertiary d-flex justify-content-between align-items-center">
                            <span className="fw-semibold">Upload Reports</span>
                            {reportFiles.length > 0 && (
                                <span className="badge text-bg-secondary">{reportFiles.length} selected</span>
                            )}
                        </div>
                        {(reportFileLoder || reportFileData.length > 0) && (
                            <ul className="list-group list-group-flush border-bottom">
                                {reportFileLoder ? (
                                    <li className="list-group-item text-center py-3">
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Loading reports...
                                    </li>
                                ) : (

                                    reportFileData.map((item, index) => (
                                        <li
                                            key={item.id}
                                            className="list-group-item d-flex justify-content-between align-items-center gap-3"
                                        >
                                            {editingId === item.id ? (
                                                // ===== Edit Mode =====
                                                <div className="flex-grow-1" style={{ minWidth: 0 }}>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-sm mb-1"
                                                        value={editTitle}
                                                        onChange={(e) => setEditTitle(e.target.value)}
                                                        onKeyDown={(e) => {
                                                            if (e.key === "Enter") handleTitleSave(item);
                                                            if (e.key === "Escape") handleEditCancel();
                                                        }}
                                                        placeholder="Enter title"
                                                        autoFocus
                                                        disabled={savingTitleId === item.id}
                                                    />

                                                    <small
                                                        className="text-body-secondary"
                                                        style={{ overflowWrap: 'anywhere' }}
                                                    >
                                                        {item.report_file.split('/').pop()} &bull; {formatDateTime(item.created_at)}
                                                    </small>
                                                </div>
                                            ) : (
                                                // ===== View Mode =====
                                                <div style={{ minWidth: 0 }}>
                                                    <div className="fw-semibold">
                                                        {item.report_title || `Report ${index + 1}`}
                                                    </div>

                                                    <small
                                                        className="text-body-secondary"
                                                        style={{ overflowWrap: 'anywhere' }}
                                                    >
                                                        <a
                                                            href={`${DOC_BASE_URL}${item.report_file}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-body-secondary small"
                                                            style={{
                                                                overflowWrap: 'anywhere',
                                                                textDecoration: 'none',
                                                                cursor: 'pointer'
                                                            }}
                                                        >
                                                            {item.report_file.split('/').pop()} &bull; {formatDateTime(item.created_at)}
                                                        </a>                                                    </small>
                                                </div>
                                            )}

                                            {role === "2" && (

                                                <div className="d-flex align-items-center gap-2 flex-shrink-0">
                                                    {editingId === item.id ? (
                                                        <>
                                                            {/* Save Button */}
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-outline-success rounded-circle d-flex align-items-center justify-content-center"
                                                                style={{ width: 34, height: 34 }}
                                                                title="Save title"
                                                                aria-label="Save title"
                                                                onClick={() => handleTitleSave(item)}
                                                                disabled={savingTitleId === item.id}
                                                            >
                                                                {savingTitleId === item.id ? (
                                                                    <span className="spinner-border spinner-border-sm"></span>
                                                                ) : (
                                                                    <Check size={16} />
                                                                )}
                                                            </button>

                                                            {/* Cancel Button */}
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-outline-secondary rounded-circle d-flex align-items-center justify-content-center"
                                                                style={{ width: 34, height: 34 }}
                                                                title="Cancel"
                                                                aria-label="Cancel"
                                                                onClick={handleEditCancel}
                                                                disabled={savingTitleId === item.id}
                                                            >
                                                                <X size={16} />
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            {/* Edit Button */}
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-outline-primary rounded-circle d-flex align-items-center justify-content-center"
                                                                style={{ width: 34, height: 34 }}
                                                                title="Edit title"
                                                                aria-label="Edit title"
                                                                onClick={() => handleEditStart(item, index)}
                                                                disabled={deletingReportId !== null}
                                                            >
                                                                <Pencil size={16} />
                                                            </button>

                                                            {/* Delete Button */}
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-outline-danger rounded-circle d-flex align-items-center justify-content-center"
                                                                style={{ width: 34, height: 34 }}
                                                                title="Delete report"
                                                                aria-label="Delete report"
                                                                onClick={() => handleReportDelete(item)}
                                                                disabled={deletingReportId !== null}
                                                            >
                                                                {deletingReportId === item.id ? (
                                                                    <span className="spinner-border spinner-border-sm"></span>
                                                                ) : (
                                                                    <Trash2 size={16} />
                                                                )}
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            )}
                                        </li>
                                    ))
                                )}
                            </ul>
                        )}
                        {role === "2" && (
                            <div className="card-body">
                                <label htmlFor="reportFiles" className="form-label">
                                    Select report files (PDF, images, documents)
                                </label>
                                <input
                                    key={fileInputKey}
                                    id="reportFiles"
                                    type="file"
                                    className="form-control mb-3"
                                    multiple
                                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                    onChange={handleFileChange}
                                    disabled={reportUploading}
                                />

                                {reportFiles.length > 0 && (
                                    <ul className="list-group mb-3">
                                        {reportFiles.map((file, index) => (
                                            <li
                                                key={`${file.name}-${file.size}`}
                                                className="list-group-item d-flex justify-content-between align-items-center gap-3"
                                            >
                                                <div className="d-flex align-items-center gap-2 text-break">
                                                    <FileText size={18} className="text-primary flex-shrink-0" />
                                                    <div>
                                                        <div className="fw-semibold">{file.name}</div>
                                                        <small className="text-body-secondary">
                                                            {formatFileSize(file.size)}
                                                        </small>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-danger rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                                                    style={{ width: 30, height: 30 }}
                                                    title="Remove file"
                                                    onClick={() => removeReportFile(index)}
                                                    disabled={reportUploading}
                                                >
                                                    <X size={16} />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}



                                <div className="d-flex justify-content-end gap-2">
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() => setReportFiles([])}
                                        disabled={reportUploading || reportFiles.length === 0}
                                    >
                                        Clear all
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        onClick={handleReportUpload}
                                        disabled={reportUploading || reportFiles.length === 0}
                                    >
                                        {reportUploading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Uploading...
                                            </>
                                        ) : (
                                            "Upload reports"
                                        )}
                                    </button>
                                </div>

                            </div>
                        )}
                    </div>


                    {/* Prescription */}

                    <div className="card shadow-sm mb-4">
                        <div className="card-header bg-body-tertiary fw-semibold">
                            Doctor's Prescription
                        </div>
                        <div className="card-body">

                            <div className="mb-4">
                                <div className="text-body-secondary small mb-2">Previous prescriptions</div>

                                {prescriptionLoder ? (
                                    <div className="text-center py-3">
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Loading...
                                    </div>
                                ) : prescriptionData.length === 0 ? (
                                    <div className="text-body-secondary border rounded p-3 text-center">
                                        No prescription added yet.
                                    </div>
                                ) : (
                                    <ul className="list-group">
                                        {prescriptionData.map((item) => (
                                            <li
                                                key={item.id}
                                                className="list-group-item d-flex justify-content-between align-items-start gap-3 py-3"
                                            >
                                                <div className="flex-grow-1">
                                                    <div
                                                        className="mb-2 text-break"
                                                        style={{ whiteSpace: "pre-wrap" }}
                                                    >
                                                        {item.prescription_text}
                                                    </div>
                                                    <small className="text-body-secondary">
                                                        {formatDateTime(item.created_at)}
                                                    </small>
                                                </div>
                                                {role === "2" && (
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                                                        style={{ width: 34, height: 34 }}
                                                        title="Delete prescription"
                                                        aria-label="Delete prescription"
                                                        onClick={() => handlePrescriptionDelete(item.id, item.status)}
                                                        disabled={deletingId !== null}
                                                    >
                                                        {deletingId === item.id ? (
                                                            <span className="spinner-border spinner-border-sm"></span>
                                                        ) : (
                                                            <Trash2 size={16} />
                                                        )}
                                                    </button>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            {role === "2" && (
                                <form onSubmit={handlePrescriptionSubmit}>
                                    <label htmlFor="prescription" className="form-label">
                                        Medicines and advice for {p.name?.trim()}
                                    </label>
                                    <textarea
                                        id="prescription"
                                        className="form-control mb-3"
                                        rows={6}
                                        placeholder="e.g. Tab Paracetamol 500mg - 1 morning, 1 night after food, 5 days"
                                        value={prescription}
                                        onChange={(e) => setPrescription(e.target.value)}
                                        disabled={submitting}
                                    />
                                    <div className="d-flex justify-content-end gap-2">
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() => setPrescription("")}
                                            disabled={submitting || !prescription}
                                        >
                                            Clear
                                        </button>
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={submitting || !prescription.trim()}
                                        >
                                            {submitting ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                                    Saving...
                                                </>
                                            ) : (
                                                "Save prescription"
                                            )}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>


                    {/* Record info */}
                    <div className="text-body-secondary small d-flex flex-wrap gap-4">
                        <span>Created: {formatDateTime(p.created_at)}</span>
                        <span>Last updated: {formatDateTime(p.updated_at)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}