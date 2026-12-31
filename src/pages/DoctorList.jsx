
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axiosInstance from "../helpers/axiosInstance";
import Loader from "../components/Loader";
import ImportDoctorComponents from "../components/ImportDoctorComponents";
const specializationMap = {
    "1": "Dental",
    "2": "Pediatrician",
    "3": "MBBS",
    "4": "Endocrinologist"
};

export default function DoctorList() {
    const navigate = useNavigate();
    const [doctorData, setDoctorData] = useState([]);
    const [loder, setLoder] = useState(false);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('1');
    const [page, setPage] = useState(1);
    const [totalPage, setTotalPage] = useState(1);
    const [showImport, setShowImport] = useState(false);
    const [exportLoading, setExportLoading] = useState(false);



    const fetchdoctorlist = async () => {
        try {
            setLoder(true);
            const formdata = new FormData();
            formdata.append("search", search);
            formdata.append("status", status);
            formdata.append("page", page);
            const response = await axiosInstance.post(
                "doctor_list",
                formdata
            );
            if (response.data.status === "success") {
                setDoctorData(response.data.data);
                setTotalPage(Number(response.data.pagination.totalPage));
            } else {
                toast.error(response.data.message);
            }

        } catch (error) {
            console.log("Error Response:", error.response?.data);
            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Something went wrong. Please try again"
            );

        } finally {
            setLoder(false);
        }
    };


    const handleDoctorStatus = async (doctor) => {
        try {
            setLoder(true);

            const formdata = new FormData();

            formdata.append("id", doctor.id);

            // Status 1 = Block (A), Status 0 = Unblock (B)
            formdata.append(
                "status",
                doctor.status === "1" ? "A" : "B"
            );

            const response = await axiosInstance.post(
                "doctor_update",
                formdata
            );

            if (response.data.status === "success") {
                toast.success(
                    response.data.message || "Doctor status updated successfully"
                );

                // Refresh doctor list
                await fetchdoctorlist();
            } else {
                toast.error(
                    response.data.message || "Status update failed"
                );
            }

        } catch (error) {
            console.log("Doctor Status Error:", error.response?.data);

            toast.error(
                error.response?.data?.message ||
                "Something went wrong"
            );
        } finally {
            setLoder(false);
        }
    };

    const handleExportDoctor = async () => {
        try {
            setExportLoading(true);
            const formdata = new FormData();
            formdata.append("search", search);
            formdata.append("status", status);
            const response = await axiosInstance.post("doctor_export", formdata);

            if (response.data.status === "success") {
                const url = response.data.data;
                if (!url) {
                    toast.error("Export url not found.");
                    return;
                }

                const a = document.createElement("a");
                a.href = url;
                a.download = "doctor_list.pdf";
                // a.target = "_blank";
                // a.rel = "noopener noreferrer";
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);

                toast.success(response.data.message || "Doctor list exported");
            } else {
                toast.error(response.data.message);
            }
        } catch (err) {
            toast.error(
                err?.response?.data?.message ||
                "Something went wrong. Please try again"
            );
        } finally {
            setExportLoading(false);
        }
    };

    useEffect(() => {
        fetchdoctorlist();
    }, [search, status, page])

    return (
        <>
            {loder && (
                <Loader />
            )}
            <div className="container justify-content-center align-items-center mt-2">
                <div className="row p-2 m-2">
                    <div className="col-md-12 text-start text-primary p-2 mb-2">
                        <h5>Doctor List Management</h5>
                    </div>
                    {/* Search */}
                    <div className="col-md-5">
                        <input
                            type="text"
                            className="form-control"
                            name="search"
                            id="searchInputId"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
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
                            onChange={(e) => setStatus(e.target.value)}
                        >
                            <option value="">All</option>
                            <option value="1">Active</option>
                            <option value="0">Inactive</option>
                        </select>
                    </div>

                    {/* Add Doctor */}
                    <div className="col-md-5 text-md-end">
                        <button
                            type="button"
                            className="btn btn-outline-primary me-2"
                            onClick={() => setShowImport(true)}
                        >
                            Import
                        </button>

                        <button
                            type="button"
                            className="btn btn-outline-success me-2"
                            onClick={handleExportDoctor}
                            disabled={exportLoading}
                        >
                            {exportLoading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                    Exporting...
                                </>
                            ) : (
                                "Export"
                            )}
                        </button>

                        <a href="/doctor_form" className="btn btn-primary">
                            Add Doctor
                        </a>
                    </div>

                    {/* Doctor Table */}

                    <div className="col-md-12 p-2">
                        <div className="table-responsive">

                            <table className="table table-hover">

                                <thead>
                                    <tr>
                                        <th scope="col" className="text-nowrap">#</th>
                                        <th scope="col" className="text-nowrap">Name</th>
                                        <th scope="col" className="text-nowrap">Email</th>
                                        <th scope="col" className="text-nowrap">Phone</th>
                                        <th scope="col" className="text-nowrap">Specialization</th>
                                        <th scope="col" className="text-nowrap">Created Date</th>
                                        <th scope="col" className="text-nowrap">Updated Date</th>
                                        <th scope="col" className="text-nowrap">Status</th>
                                        <th scope="col" className="text-nowrap">Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {doctorData.length > 0 ? (
                                        doctorData.map((doctor, index) => (

                                            <tr key={doctor.id}
                                                onClick={() => navigate('/doctor_view', {
                                                    state: { id: doctor?.id }
                                                })}
                                            >

                                                <td>{index + 1}</td>
                                                <td>{doctor.name}</td>
                                                <td>{doctor.email}</td>
                                                <td>{doctor.phone}</td>

                                                <td>
                                                    {doctor.specialization?.split(",").map((spec) => (
                                                        specializationMap[spec.trim()] && (
                                                            <span
                                                                key={spec}
                                                                className="badge bg-primary text-white p-1 me-1"
                                                            >
                                                                {specializationMap[spec.trim()]}
                                                            </span>
                                                        )
                                                    ))}
                                                </td>

                                                <td>
                                                    {new Date(doctor.created_at).toLocaleDateString("en-GB")}
                                                </td>

                                                <td>
                                                    {new Date(doctor.updated_at).toLocaleDateString("en-GB")}
                                                </td>

                                                <td>
                                                    {doctor.status === "1" ? (
                                                        <span className="badge bg-success">Active</span>
                                                    ) : (
                                                        <span className="badge bg-danger">Inactive</span>
                                                    )}
                                                </td>

                                                <td className="text-nowrap">

                                                    {/* Edit Button */}
                                                    <button
                                                        type="button"
                                                        className="btn btn-primary btn-sm me-1"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            navigate("/doctor_form", {
                                                                state: { doctor: doctor }
                                                            })

                                                        }

                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    {/* Block / Unblock Button */}
                                                    {doctor.status === "1" ? (
                                                        <button
                                                            type="button"
                                                            className="btn btn-danger btn-sm"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDoctorStatus(doctor)
                                                            }}
                                                        >
                                                            Block
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            className="btn btn-success btn-sm"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDoctorStatus(doctor)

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
                                            <td colSpan="9" className="text-center">
                                                No Doctors Found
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
                                <li className={`page-item ${page === totalPage ? "disabled" : ""}`}>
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
                    <ImportDoctorComponents
                        show={showImport}
                        onClose={() => setShowImport(false)}
                        onSuccess={fetchdoctorlist}
                    />

                </div>
            </div>

        </>

    );
}
