
import axios from "axios";
import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../api";
import { toast } from 'react-toastify';
import axiosInstance from "../helpers/axiosInstance";
import Loader from "../components/Loader";

export default function Dashbord() {
    const [loading, setLoading] = useState(true);

    const [dashbordData, setDashbordData] = useState({
        totaldoctor: 0,
        totalpatient: 0
    });

    const fetchdashborddata = async () => {
        setLoading(true);
        try {

            const response = await axiosInstance.get("dashbord_count");
            if (response.data.status === "success") {
                setDashbordData(response.data.data);
                setLoading(false);
            } else {
                toast.error(response.data.message);

            }
        } catch (error) {
            console.log("Error is", e.message);
            toast.error(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            );
            setLoading(false);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchdashborddata();
    }, []);

    const user_role = localStorage.getItem('user_role');

    return (
        <>
            {loading && <Loader />}
            <div className="dashboard-wrapper backgroundImage">

                <div className="container dashboard-content">

                    <div className="row mb-5">
                        <div className="col-12 text-center">

                            <h1 className="display-5 fw-bold text-white fontfaimaly">
                                Hospital Management Dashboard
                            </h1>

                            <p className="text-white-50 fs-5">
                                Overview of patients and medical staff
                            </p>

                        </div>
                    </div>

                    <div className="row g-4 justify-content-center">

                        {/* Total Patient Card */}
                        <div className="col-md-5">
                            <div className="stat-card text-center text-white h-100 d-flex flex-column justify-content-between">

                                <div>
                                    <h4 className="text-uppercase text-info fw-semibold mb-3 fontfaimaly">
                                        Total Patients
                                    </h4>

                                    <div className="stat-number mb-4 fontfaimaly" id="totalPatient">
                                        {dashbordData.totalpatient}
                                    </div>
                                </div>

                                <div>
                                    <a
                                        href="/patient_list"
                                        className="btn btn-info text-white px-5 py-2 btn-custom fontfaimaly"
                                    >
                                        View Patients
                                    </a>
                                </div>

                            </div>
                        </div>

                        {(user_role === '1') && (

                            <div className="col-md-5">
                                <div className="stat-card text-center text-white h-100 d-flex flex-column justify-content-between">

                                    <div>
                                        <h4 className="text-uppercase text-warning fw-semibold mb-3 fontfaimaly">
                                            Total Doctors
                                        </h4>

                                        <div className="stat-number mb-4 fontfaimaly" id="totalDoctor">
                                            {dashbordData.totaldoctor}
                                        </div>
                                    </div>

                                    <div>
                                        <a
                                            href="/doctor_list"
                                            className="btn btn-warning text-dark px-5 py-2 btn-custom fontfaimaly"
                                        >
                                            View Doctors
                                        </a>
                                    </div>

                                </div>
                            </div>

                        )}


                    </div>

                </div>

            </div>
        </>

    );
}
