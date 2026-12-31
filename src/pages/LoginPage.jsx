
import React, { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../api";
import { useNavigate, Link } from "react-router-dom";
import { toast } from 'react-toastify';

export default function LoginPage() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            setLoading(true);
            const formdata = new FormData();
            formdata.append("email", email);
            formdata.append("password", password);
            if (!email) {
                toast.error("Email is required");
                return;
            }
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(email.trim())) {
                toast.error("Please enter a valid email address");
                return;
            }
            if (!password) {
                toast.error("Password is required");
                return;
            }
            if (password.length < 3) {
                toast.error("Password must be at least 3 characters long");
                return;
            }
            const response = await axios.post(
                `${API_BASE_URL}login`,
                formdata
            );

            if (response.data.status === "success") {
                const accessToken = response.data.data.access_token;
                const refreshToken = response.data.data.refresh_token;
                const user_id = response.data.data.user_id;
                const user_role = response.data.data.user_role;
                const user_name = response.data.data.user_name;

                localStorage.setItem("access_token", accessToken);
                localStorage.setItem("refresh_token", refreshToken);
                localStorage.setItem("user_id", user_id);
                localStorage.setItem("user_role", user_role);
                localStorage.setItem("user_name", user_name);

                toast.success(response.data.data.user_role === "1" ? "Admin Login Successfully" : "Doctor Login Successfully");
                // if (user_role === "3") {
                //     navigate("/patient_dashboard", { replace: true });
                // } else {
                //     navigate('/dashbord');
                // }
                navigate('/');

                setEmail('');
                setPassword('');

            } else {
                toast.error(response.data.message || "Login failed!");
            }

        } catch (error) {
            console.log("Login Error:", error);
            toast.error(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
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

                            <div className="col-md-12 text-center text-primary">
                                <i className="fa-solid fa-house-medical"></i>
                            </div>

                            <div className="col-md-12 text-center text-primary p-2 mb-2">
                                <span className="fw-bold fs-5">
                                    Login Page
                                </span>
                                <hr />
                            </div>

                            <div className="col-md-12 p-2">

                                <form
                                    onSubmit={handleLogin}
                                    className="row g-3"
                                >

                                    {/* Email */}
                                    <div className="col-md-12">
                                        <label
                                            htmlFor="inputEmail4"
                                            className="form-label text-primary"
                                        >
                                            Email <span className="text-danger">*</span>
                                        </label>

                                        <input
                                            type="email"
                                            name="email"
                                            className="form-control"
                                            id="inputEmail4"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                        // required
                                        />
                                    </div>

                                    {/* Password */}
                                    <div className="col-md-12">
                                        <label
                                            htmlFor="inputPassword4"
                                            className="form-label text-primary"
                                        >
                                            Password <span className="text-danger">*</span>
                                        </label>

                                        <input
                                            type="password"
                                            name="password"
                                            className="form-control"
                                            id="inputPassword4"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                        // required
                                        />
                                    </div>


                                    {/* Submit */}
                                    <div className="col-12 text-center mt-4">
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={loading}
                                        >
                                            {loading ? "Please Wait..." : "Login User"}
                                        </button>
                                    </div>
                                    <div className="col-md-12 text-center">
                                        <Link
                                            to="/forget-password"
                                            className="text-decoration-none text-primary"
                                        >
                                            Forgot Password
                                        </Link>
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
