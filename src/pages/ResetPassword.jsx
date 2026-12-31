import React, { useState } from 'react';
import axiosInstance from '../helpers/axiosInstance';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

export default function ResetPassword() {
    const navigate = useNavigate();
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const [newpassword, setNewpassword] = useState('');
    const [confirmnewpassword, setConfirmnewpassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const formdata = new FormData();
            formdata.append('newpassword', newpassword);
            formdata.append('confirmnewpassword', confirmnewpassword);
            formdata.append('token', token);
            if (!newpassword) {
                toast.error("New Password is required");
                return;
            }
            if (!confirmnewpassword) {
                toast.error("New Confirm Password is required");
                return;
            }
            if (newpassword !== confirmnewpassword) {
                toast.error("New Password and Confirm Password do not match");
                return;
            }
            if (!token) {
                toast.error("Token is required");
                return;
            }
            const response = await axiosInstance.post('reset_password', formdata);
            if (response.data.status === 'success') {
                toast.success(response.data.message);
                setLoading(false);
                navigate('/login');
                localStorage.clear();
            } else {
                toast.error(response.data.message);
                setLoading(false);
            }

        } catch (error) {
            toast.error(error.response.data.message || 'Something went wrong');
            setLoading(false);

        } finally {
            setLoading(false);

        }
    }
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
                                    Reset Password Page
                                </span>
                                <hr />
                            </div>

                            <div className="col-md-12 p-2">

                                <form
                                    onSubmit={handleResetPassword}
                                    className="row g-3"
                                >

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
                                            value={newpassword}
                                            onChange={(e) => setNewpassword(e.target.value)}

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
                                            value={confirmnewpassword}
                                            onChange={(e) => setConfirmnewpassword(e.target.value)}

                                        />
                                    </div>
                                    {/* Submit */}
                                    <div className="col-12 text-center mt-4">
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={loading}
                                        >
                                            {loading ? "Please Wait..." : "Reset Password"}
                                        </button>
                                    </div>

                                </form>

                            </div>

                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}