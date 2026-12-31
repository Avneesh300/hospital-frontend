
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axiosInstance from "../helpers/axiosInstance";
import Loader from "../components/Loader";

export default function PatientList() {
    const navigate = useNavigate();

    const [patientData, setPatientData] = useState([]);
    const [loader, setLoader] = useState(false);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("1");
    const [page, setPage] = useState(1);
    const [totalPage, setTotalPage] = useState(1);
    const [offset, setOffset] = useState(0);

    // Fetch Patient List API
    const fetchPatientList = async () => {
        try {
            setLoader(true);

            const formdata = new FormData();

            formdata.append("search", search);
            formdata.append("status", status);
            formdata.append("page", page);

            const response = await axiosInstance.post(
                "patient_list",
                formdata
            );

            if (response.data.status === "success") {
                setPatientData(response.data.data || []);

                setTotalPage(
                    Number(response.data.pagination?.totalPage) || 1
                );

                setOffset(
                    Number(response.data.pagination?.offset) || 0
                );
            } else {
                setPatientData([]);
                toast.error(
                    response.data.message || "Patient list not found"
                );
            }

        } catch (error) {
            console.log("Patient List Error:", error.response?.data);

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Something went wrong. Please try again"
            );

        } finally {
            setLoader(false);
        }
    };

    // API call when search, status or page changes
    useEffect(() => {
        fetchPatientList();
    }, [search, status, page]);

    // Date Format
    const formatDate = (date) => {
        if (!date) return "-";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "-";

        return parsedDate.toLocaleDateString("en-GB");
    };

    const handlePatientStatus = async (patient) => {
        try {
            setLoader(true);

            const formdata = new FormData();

            formdata.append("id", patient.id);

            // 1 = Block (A), 0 = Unblock (B)
            formdata.append(
                "status",
                patient.status === "1" ? "A" : "B"
            );

            const response = await axiosInstance.post(
                "patient_status_update",
                formdata
            );

            if (response.data.status === "success") {
                toast.success(
                    response.data.message || "Patient status updated successfully"
                );

                await fetchPatientList();
            } else {
                toast.error(
                    response.data.message || "Patient status update failed"
                );
            }

        } catch (error) {
            console.log("Patient Status Error:", error.response?.data);

            toast.error(
                error.response?.data?.message ||
                "Something went wrong"
            );
        } finally {
            setLoader(false);
        }
    };

    return (
        <>
            {loader && <Loader />}

            <div className="container justify-content-center align-items-center mt-2">

                <div className="row p-2 m-2">

                    {/* Header */}
                    <div className="col-md-12 text-start text-primary p-2 mb-2">
                        <h5>Patient List Management</h5>
                    </div>

                    {/* Search */}
                    <div className="col-md-5">
                        <input
                            type="text"
                            className="form-control"
                            name="search"
                            id="searchInputId"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Search name email"
                        />
                    </div>

                    {/* Status Filter */}
                    <div className="col-md-2 text-md-end">
                        <select
                            name="statusSearch"
                            id="statusSearchId"
                            className="form-control"
                            value={status}
                            onChange={(e) => {
                                setStatus(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="">All</option>
                            <option value="1">Active</option>
                            <option value="0">Inactive</option>
                        </select>
                    </div>

                    {/* Add Patient */}
                    <div className="col-md-5 text-md-end">
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => navigate("/patient_form")}
                        >
                            Add Patient
                        </button>
                    </div>

                    {/* Patient Table */}
                    <div className="col-md-12 p-2">

                        <div className="table-responsive">

                            <table className="table table-hover">

                                <thead>
                                    <tr >
                                        <th scope="col" className="text-nowrap">#</th>
                                        <th scope="col" className="text-nowrap">Admission No</th>
                                        <th scope="col" className="text-nowrap">Name</th>
                                        <th scope="col" className="text-nowrap">Email</th>
                                        <th scope="col" className="text-nowrap">Phone</th>
                                        <th scope="col" className="text-nowrap">Age</th>
                                        <th scope="col" className="text-nowrap">Doctor</th>
                                        <th scope="col" className="text-nowrap">Gender</th>
                                        <th scope="col" className="text-nowrap">Created Date</th>
                                        <th scope="col" className="text-nowrap">Updated Date</th>
                                        <th scope="col" className="text-nowrap">Status</th>
                                        <th scope="col" className="text-nowrap">Action</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {patientData.length > 0 ? (

                                        patientData.map((patient, index) => (

                                            <tr
                                                key={patient.id}
                                                className="cursor-pointer"
                                                onClick={() => navigate('/patient_view', {
                                                    state: {
                                                        id: patient?.id,
                                                        doctor_id: patient?.doctor_id,
                                                    }
                                                })}
                                            >
                                                {/* Serial Number */}
                                                <td className="text-nowrap">
                                                    {offset + index + 1}
                                                </td>

                                                {/* Admission No */}
                                                <td className="text-nowrap">
                                                    {patient.order_no || "-"}
                                                </td>

                                                {/* Name */}
                                                <td className="text-nowrap">
                                                    {patient.name || "-"}
                                                </td>

                                                {/* Email */}
                                                <td className="text-nowrap">
                                                    {patient.email || "-"}
                                                </td>

                                                {/* Phone */}
                                                <td className="text-nowrap">
                                                    {patient.phone || "-"}
                                                </td>

                                                {/* Age */}
                                                <td className="text-nowrap">
                                                    {patient.age || "-"}
                                                </td>

                                                {/* Doctor */}
                                                <td className="text-nowrap">
                                                    {patient.doctor_name || "-"}
                                                </td>

                                                {/* Gender */}
                                                <td className="text-nowrap">
                                                    {patient.gender || "-"}
                                                </td>

                                                {/* Created Date */}
                                                <td className="text-nowrap">
                                                    {formatDate(patient.created_at)}
                                                </td>

                                                {/* Updated Date */}
                                                <td className="text-nowrap">
                                                    {formatDate(patient.updated_at)}
                                                </td>

                                                {/* Status */}
                                                <td className="text-nowrap">
                                                    {patient.status === "1" ? (
                                                        <span className="badge bg-success">
                                                            Active
                                                        </span>
                                                    ) : (
                                                        <span className="badge bg-danger">
                                                            Inactive
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Action */}
                                                {/* Action */}
                                                <td className="text-nowrap">

                                                    {/* Edit Button */}
                                                    <button
                                                        type="button"
                                                        className="btn btn-primary btn-sm me-1"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            navigate("/patient_form", { state: { patient } });
                                                        }}
                                                    >
                                                        Edit
                                                    </button>

                                                    {/* Block / Unblock Button */}
                                                    {patient.status === "1" ? (
                                                        <button
                                                            type="button"
                                                            className="btn btn-danger btn-sm"
                                                            onClick={(e) => { 
                                                                e.stopPropagation();
                                                                handlePatientStatus(patient)
                                                            }}
                                                        >
                                                            Block
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            className="btn btn-success btn-sm"
                                                            onClick={(e) =>{ 
                                                                e.stopPropagation();
                                                                handlePatientStatus(patient)
                                                            }}
                                                        >
                                                            Unblock
                                                        </button>
                                                    )}

                                                </td>

                                            </tr>

                                        ))

                                    ) : (

                                        <tr>
                                            <td colSpan="12" className="text-center">
                                                No Patients Found
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>
                    </div>

                    {/* Pagination */}
                    <div className="col-md-12">

                        <nav>
                            <ul className="pagination justify-content-start">

                                {/* Previous */}
                                <li className={`page-item ${page === 1 ? "disabled" : ""}`}>

                                    <button
                                        type="button"
                                        className="page-link"
                                        disabled={page === 1}
                                        onClick={() => setPage(page - 1)}
                                    >
                                        Previous
                                    </button>

                                </li>

                                {/* Page Numbers */}
                                {Array.from(
                                    { length: totalPage },
                                    (_, index) => index + 1
                                ).map((pageNumber) => (

                                    <li
                                        key={pageNumber}
                                        className={`page-item ${page === pageNumber ? "active" : ""
                                            }`}
                                    >

                                        <button
                                            type="button"
                                            className="page-link"
                                            onClick={() => setPage(pageNumber)}
                                        >
                                            {pageNumber}
                                        </button>

                                    </li>

                                ))}

                                {/* Next */}
                                <li className={`page-item ${page === totalPage ? "disabled" : ""
                                    }`}>

                                    <button
                                        type="button"
                                        className="page-link"
                                        disabled={page === totalPage}
                                        onClick={() => setPage(page + 1)}
                                    >
                                        Next
                                    </button>

                                </li>

                            </ul>
                        </nav>

                    </div>

                </div>
            </div>
        </>
    );
}
