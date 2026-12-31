
import React, { useState } from "react";
import axiosInstance from "../helpers/axiosInstance";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export default function ChangePassword() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        currentpassword: "",
        newpassword: "",
        confirmnewpassword: ""
    });
    const [loading, setLoading] = useState(false);
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.currentpassword) {
            toast.error("Current Password is required");
            return;
        }
        if (!formData.newpassword) {
            toast.error("New Current Password is required");
            return;
        }
        if (!formData.confirmnewpassword) {
            toast.error("Confirm Password Password is required");
            return;
        }

        if (formData.newpassword !== formData.confirmnewpassword) {
            toast.error("New password and confirm password do not match");
            return;
        }

        try {
            setLoading(true);

            const formdata = new FormData();

            formdata.append("currentpassword", formData.currentpassword);
            formdata.append("password", formData.newpassword);
            formdata.append("confirm_password", formData.confirmnewpassword);

            const response = await axiosInstance.post(
                "change_password",
                formdata
            );

            if (response.data.status === "success") {
                toast.success(
                    response.data.message || "Password changed successfully"
                );
                setFormData({
                    currentpassword: "",
                    newpassword: "",
                    confirmnewpassword: ""
                });
                localStorage.clear();
                navigate('/login')
            } else {
                toast.error(
                    response.data.message || "Password change failed"
                );
            }

        } catch (error) {
            console.log("Change Password Error:", error);

            toast.error(
                error.response?.data?.message ||
                "Something went wrong. Please try again"
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center vh-100">

            <div className="row w-100 justify-content-center">

                <div className="col-md-4 rounded p-2 m-2">

                    <div className="card border-0 rounded shadow-lg">

                        <div className="card-body">

                            {/* Hospital Icon */}
                            <div className="col-md-12 text-center text-primary">
                                <i className="fa-solid fa-house-medical"></i>
                            </div>

                            {/* Heading */}
                            <div className="col-md-12 text-center text-primary p-2 mb-2">
                                <span className="fw-bold fs-5">
                                    Change Password
                                </span>
                                <hr />
                            </div>

                            {/* Change Password Form */}
                            <div className="col-md-12 p-2">

                                <form
                                    onSubmit={handleSubmit}
                                    className="row g-3"
                                >

                                    {/* Current Password */}
                                    <div className="col-md-12">
                                        <label
                                            htmlFor="inputncurrentPassword4"
                                            className="form-label text-primary"
                                        >
                                            Current Password <span className="text-danger">*</span>
                                        </label>

                                        <input
                                            type="password"
                                            name="currentpassword"
                                            className="form-control"
                                            id="inputncurrentPassword4"
                                            value={formData.currentpassword}
                                            onChange={handleChange}

                                        />
                                    </div>

                                    {/* New Password */}
                                    <div className="col-md-12">
                                        <label
                                            htmlFor="inputnewPassword4"
                                            className="form-label text-primary"
                                        >
                                            New Password <span className="text-danger">*</span>
                                        </label>

                                        <input
                                            type="password"
                                            name="newpassword"
                                            className="form-control"
                                            id="inputnewPassword4"
                                            value={formData.newpassword}
                                            onChange={handleChange}

                                        />
                                    </div>

                                    {/* Confirm New Password */}
                                    <div className="col-md-12">
                                        <label
                                            htmlFor="inputconfirmnewPassword4"
                                            className="form-label text-primary"
                                        >
                                            Confirm New Password <span className="text-danger">*</span>
                                        </label>

                                        <input
                                            type="password"
                                            name="confirmnewpassword"
                                            className="form-control"
                                            id="inputconfirmnewPassword4"
                                            value={formData.confirmnewpassword}
                                            onChange={handleChange}

                                        />
                                    </div>

                                    {/* Submit Button */}
                                    <div className="col-12 text-center mt-4">

                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={loading}
                                        >
                                            {loading
                                                ? "Please Wait..."
                                                : "Change Password"}
                                        </button>

                                    </div>

                                </form>

                            </div>

                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
