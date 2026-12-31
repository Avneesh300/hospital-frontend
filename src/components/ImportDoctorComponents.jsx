import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Download, Upload, FileSpreadsheet, X } from "lucide-react";
import axiosInstance from "../helpers/axiosInstance";

const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const ALLOWED_EXT = ["csv", "xls", "xlsx"];

export default function ImportDoctorComponents({ show, onClose, onSuccess }) {
    const [templateLoading, setTemplateLoading] = useState(false);
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [validationErrors, setValidationErrors] = useState([]);


    useEffect(() => {
        if (show) {
            document.body.classList.add("modal-open");
        }
        return () => document.body.classList.remove("modal-open");
    }, [show]);

    const resetFile = () => {
        setFile(null);
        setValidationErrors([]);
        setFileInputKey((k) => k + 1);
    };

    const handleClose = () => {
        if (uploading) return;
        resetFile();
        onClose();
    };

    const handleGenerateTemplate = async () => {
        try {
            setTemplateLoading(true);
            const response = await axiosInstance.post("doctor_import_template", '');
            if (response.data.status === "success") {
                const url = response.data.data?.url || response.data.data;
                if (!url) {
                    toast.error("Template url not found.");
                    return;
                }
                const a = document.createElement("a");
                a.href = url;
                a.download = "doctor_import_template";
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                toast.success(response.data.message || "Template downloaded");
            } else {
                toast.error(response.data.message);
            }
        } catch (err) {
            toast.error(
                err?.response?.data?.message ||
                "Something went wrong. Please try again"
            );
        } finally {
            setTemplateLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const selected = e.target.files[0];
        if (!selected) return;
        const ext = selected.name.split(".").pop().toLowerCase();
        if (!ALLOWED_EXT.includes(ext)) {
            toast.error("Only CSV, XLS or XLSX file is allowed.");
            setFileInputKey((k) => k + 1);
            return;
        }
        setValidationErrors([]);
        setFile(selected);

    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) {
            toast.error("Please select a file first.");
            return;
        }
        try {
            setUploading(true);
            setValidationErrors([]);
            const formdata = new FormData();
            formdata.append("import", file);
            const response = await axiosInstance.post("doctor_import", formdata);

            if (response.data.status === "success") {
                toast.success(response.data.message || "Doctors imported successfully");
                resetFile();
                if (onSuccess) await onSuccess();
                onClose();
            } else if (response.data.status === "validation_error") {
                setValidationErrors(Array.isArray(response.data.data) ? response.data.data : []);
                toast.error(response.data.message || "Validation error");
            } else {
                toast.error(response.data.message);
            }
        } catch (err) {
            const resData = err?.response?.data;
            if (resData?.status === "validation_error") {
                setValidationErrors(Array.isArray(resData.data) ? resData.data : []);
                toast.error(resData.message || "Validation error");
            } else {
                toast.error(resData?.message || "Something went wrong. Please try again");
            }
        } finally {
            setUploading(false);
        }
    };

    if (!show) return null;

    return (
        <>
            <div
                className="modal d-block"
                tabIndex="-1"
                role="dialog"
                aria-modal="true"
                onClick={handleClose}
            >
                <div
                    className="modal-dialog modal-dialog-centered modal-lg"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="modal-content">
                        {/* Header */}
                        <div className="modal-header">
                            <div>
                                <h5 className="modal-title">Import Doctors</h5>
                                <small className="text-body-secondary">
                                    Add many doctors at once using a spreadsheet
                                </small>
                            </div>
                            <button
                                type="button"
                                className="btn-close"
                                aria-label="Close"
                                onClick={handleClose}
                                disabled={uploading}
                            ></button>
                        </div>

                        <div className="modal-body">
                            {/* Step 1: Template */}
                            <div className="border rounded p-3 mb-3">
                                <div className="fw-semibold mb-2">Step 1: Download template</div>
                                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                                    <div className="text-body-secondary small">
                                        Download the template, fill in the doctors' details and
                                        keep the column names as they are.
                                    </div>
                                    <button
                                        type="button"
                                        className="btn btn-success d-flex align-items-center gap-2"
                                        onClick={handleGenerateTemplate}
                                        disabled={templateLoading || uploading}
                                    >
                                        {templateLoading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm"></span>
                                                Generating...
                                            </>
                                        ) : (
                                            <>
                                                <Download size={18} />
                                                Generate Template
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Step 2: Upload */}
                            <form onSubmit={handleUpload} className="border rounded p-3">
                                <div className="fw-semibold mb-2">Step 2: Upload filled file</div>
                                <input
                                    key={fileInputKey}
                                    type="file"
                                    className="form-control mb-3"
                                    accept=".csv,.xls,.xlsx"
                                    onChange={handleFileChange}
                                    disabled={uploading}
                                />

                                {validationErrors.length > 0 && (
                                    <div className="alert alert-danger mb-3" role="alert">
                                        <div className="fw-semibold mb-2">
                                            Please fix the following errors ({validationErrors.length}) and upload again:
                                        </div>
                                        <ul
                                            className="mb-0 ps-3"
                                            style={{ maxHeight: 200, overflowY: "auto" }}
                                        >
                                            {validationErrors.map((msg, idx) => (
                                                <li key={idx}>{msg}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {file && (
                                    <div className="list-group mb-3">
                                        <div className="list-group-item d-flex justify-content-between align-items-center gap-3">
                                            <div className="d-flex align-items-center gap-2 text-break">
                                                <FileSpreadsheet size={20} className="text-success flex-shrink-0" />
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
                                                onClick={resetFile}
                                                disabled={uploading}
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="d-flex justify-content-end gap-2">
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={handleClose}
                                        disabled={uploading}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary d-flex align-items-center gap-2"
                                        disabled={uploading || !file}
                                    >
                                        {uploading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm"></span>
                                                Uploading...
                                            </>
                                        ) : (
                                            <>
                                                <Upload size={18} />
                                                Upload
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
            <div className="modal-backdrop show"></div>
        </>
    );
}