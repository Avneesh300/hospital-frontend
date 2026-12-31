import React, { useState } from 'react';
import axiosInstance from '../helpers/axiosInstance';
import { toast } from 'react-toastify';

export default function ForgetPassword() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleForgetPassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const formdata = new FormData();
            formdata.append('email', email);
            if (!email) {
                toast.error("Email is required");
                return;
            }
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(email.trim())) {
                toast.error("Please enter a valid email address");
                return;
            }
            const response = await axiosInstance.post('forget_password', formdata);
            if (response.data.status === 'success') {
                toast.success(response.data.message);
                setLoading(false);
            } else {
                toast.error(response.data.message);
                setLoading(false);
            }

        } catch (error) {
            toast.error(error.response.data.message || 'Something went wrong');
            setLoading(false);

        }finally{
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
                                    Forget Password Page
                                </span>
                                <hr />
                            </div>

                            <div className="col-md-12 p-2">

                                <form
                                    onSubmit={handleForgetPassword}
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

                                    {/* Submit */}
                                    <div className="col-12 text-center mt-4">
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={loading}
                                        >
                                            {loading ? "Please Wait..." : "Forget Password"}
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