import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axiosInstance from "../helpers/axiosInstance";
import Loader from "../components/Loader";

const specializationMap = {
    "1": "Dental",
    "2": "Pediatrician",
    "3": "MBBS",
    "4": "Endocrinologist",
};

const formatDateTime = (value) => {
    if (!value) return "-";
    const d = new Date(value.replace(" ", "T"));
    if (isNaN(d)) return value;
    return d.toLocaleString("en-GB", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit",
    });
};

const formatDate = (value) => {
    if (!value) return "-";
    const d = new Date(value.replace(" ", "T"));
    if (isNaN(d)) return value;
    return d.toLocaleDateString("en-GB", {
        day: "2-digit", month: "short", year: "numeric",
    });
};

const getInsuranceStatus = (endDate) => {
    if (!endDate) return { label: "N/A", cls: "bg-secondary" };
    const end = new Date(endDate.replace(" ", "T"));
    if (isNaN(end)) return { label: "N/A", cls: "bg-secondary" };
    return end >= new Date()
        ? { label: "Valid", cls: "bg-success" }
        : { label: "Expired", cls: "bg-danger" };
};

const InfoItem = ({ label, value }) => (
    <div className="col-sm-6 col-lg-4">
        <div className="text-body-secondary small mb-1">{label}</div>
        <div className="fw-semibold text-break">{value || "-"}</div>
    </div>
);

const PatientCard = ({ patient }) => {
    const insurance = getInsuranceStatus(patient.insuranceEnddate);
    const declarations = patient.declaration
        ? patient.declaration.split(",").map((s) => s.trim()).filter(Boolean)
        : [];
    const initial = (patient.name || "?").charAt(0).toUpperCase();
    const isActive = patient.status === "1";

    return (
        <div className="card patient-card shadow-sm">
            <div className="patient-row">
                {/* Left: avatar + name */}
                <div className="patient-left">
                    <div className="patient-avatar">{initial}</div>
                    <div className="overflow-hidden">
                        <h6 className="mb-1 text-truncate">{patient.name}</h6>
                        <small className="text-body-secondary d-block mb-1">
                            Order: {patient.order_no || "-"}
                        </small>
                        <span className={`badge ${isActive ? "bg-success" : "bg-danger"}`}>
                            {isActive ? "Active" : "Inactive"}
                        </span>
                    </div>
                </div>

                {/* Middle: personal info */}
                <div className="patient-middle">
                    <ul className="list-unstyled patient-info mb-0">
                        <li><span>Email</span><b className="text-break">{patient.email || "-"}</b></li>
                        <li><span>Phone</span><b>{patient.phone || "-"}</b></li>
                        <li><span>Age / Gender</span><b>{patient.age || "-"} / {patient.gender || "-"}</b></li>
                        <li><span>Marital</span><b className="text-capitalize">{patient.maritalstatus || "-"}</b></li>
                        <li><span>Address</span><b className="text-break">{patient.address || "-"}</b></li>
                    </ul>
                </div>

                {/* Right: insurance */}
                <div className="patient-right">
                    <div className="patient-insurance h-100">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <small className="fw-semibold">Insurance</small>
                            <span className={`badge ${insurance.cls}`}>{insurance.label}</span>
                        </div>
                        <div className="small"><span className="text-body-secondary">Company:</span> {patient.companyname || "-"}</div>
                        <div className="small"><span className="text-body-secondary">Plan:</span> {patient.plan_name || "-"}</div>
                        <div className="small">
                            <span className="text-body-secondary">Period:</span>{" "}
                            {formatDate(patient.insurancestartdate)} - {formatDate(patient.insuranceEnddate)}
                        </div>

                        {declarations.length > 0 && (
                            <div className="mt-2">
                                {declarations.map((item) => (
                                    <span key={item} className="badge text-bg-light border me-1 mb-1 text-capitalize">
                                        {item}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="card-footer bg-transparent small text-body-secondary">
                Added: {formatDateTime(patient.created_at)}
            </div>
        </div>
    );
};
export default function DoctorviewPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const id = location?.state?.id;

    const [doctorData, setDoctorData] = useState(null);
    const [loder, setLoder] = useState(false);

    const fetchDoctor = async () => {
        try {
            setLoder(true);
            const formdata = new FormData();
            formdata.append("id", id);
            const response = await axiosInstance.post("doctor_view", formdata);
            if (response.data.status === "success") {
                setDoctorData(response.data.data);
            } else {
                toast.error(response.data.message);
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || "Something went wrong. Please try again");
        } finally {
            setLoder(false);
        }
    };

    useEffect(() => {
        if (!id) {
            navigate("/doctor_list", { replace: true });
            return;
        }
        fetchDoctor();
    }, [id]);

    if (loder) return <Loader />;

    if (!doctorData) {
        return (
            <div className="container py-5 text-center text-body-secondary">
                No doctor data found.
            </div>
        );
    }

    const d = doctorData;
    const patientList = Array.isArray(d.patient_data) ? d.patient_data : [];

    return (
        <div className="container py-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <h2 className="h3 mb-0">Doctor Details</h2>
                <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => navigate("/doctor_list")}
                >
                    Back to list
                </button>
            </div>

            {/* Doctor info */}
            <div className="card shadow-sm mb-4">
                <div className="card-header bg-body-tertiary d-flex justify-content-between align-items-center">
                    <span className="fw-semibold">Personal Information</span>
                    {d.status === "1" ? (
                        <span className="badge bg-success">Active</span>
                    ) : (
                        <span className="badge bg-danger">Inactive</span>
                    )}
                </div>
                <div className="card-body">
                    <div className="row g-3">
                        <InfoItem label="Name" value={d.name} />
                        <InfoItem label="Email" value={d.email} />
                        <InfoItem label="Phone" value={d.phone} />
                        <div className="col-sm-6 col-lg-4">
                            <div className="text-body-secondary small mb-1">Specialization</div>
                            <div>
                                {d.specialization
                                    ? d.specialization.split(",").map((spec) =>
                                        specializationMap[spec.trim()] ? (
                                            <span key={spec} className="badge bg-primary me-1">
                                                {specializationMap[spec.trim()]}
                                            </span>
                                        ) : null
                                    )
                                    : "-"}
                            </div>
                        </div>
                        <InfoItem label="Created" value={formatDateTime(d.created_at)} />
                        <InfoItem label="Last updated" value={formatDateTime(d.updated_at)} />
                    </div>
                </div>
            </div>

            {/* Patients */}
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 className="h5 mb-0">Patients</h3>
                <span className="badge bg-primary rounded-pill">{patientList.length}</span>
            </div>

            {patientList.length === 0 ? (
                <div className="card shadow-sm">
                    <div className="card-body text-center text-body-secondary py-5">
                        <div className="empty-patient-icon mb-2">👤</div>
                       No patients are currently assigned to this doctor.
                    </div>
                </div>
            ) : (
              <div className="d-flex flex-column gap-3">
    {patientList.map((p) => (
        <PatientCard key={p.id} patient={p} />
    ))}
</div>
            )}
        </div>
    );
}