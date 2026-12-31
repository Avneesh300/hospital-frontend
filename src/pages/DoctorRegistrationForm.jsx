
import React, { useState, useEffect } from "react";
import axiosInstance from "../helpers/axiosInstance";
import { toast } from "react-toastify";
import { useNavigate, useLocation } from "react-router-dom";

const specializationList = [
    { id: 1, name: "Dental" },
    { id: 2, name: "Pediatrician" },
    { id: 3, name: "MBBS" },
    { id: 4, name: "Endocrinologist" }
];

export default function DoctorRegistrationForm() {
    const navigate = useNavigate();
    const location = useLocation();
    const doctor = location.state?.doctor;
    const isEdit = Boolean(doctor?.id);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState("");
    const [confirmpasswod, setConfirmpassword] = useState("");
    const [specialization, setSpecialization] = useState([]);
    const [submitLoader, setSubmitLoader] = useState(false);
    useEffect(() => {
        if (doctor) {
            setName(doctor.name || "");
            setEmail(doctor.email || "");
            setPhone(doctor.phone || "");
            const selectedSpecializtion = doctor.specialization ? doctor.specialization.split(",").map(item => item.trim()) : [];
            setSpecialization(selectedSpecializtion);
        }

    }, [doctor]);

    const handleSpecialization = (e) => {
        const value = e.target.value;
        if (e.target.checked) {
            setSpecialization((prev) => [...prev, value]);
        } else {
            setSpecialization((prev) =>
                prev.filter((item) => item !== value)
            );
        }
    };

    const handlesubmit = async (e) => {
        e.preventDefault();
        if (!name) {
            toast.error("Name is required");
            return;
        }
        if (!email) {
            toast.error("Email is required");
            return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            toast.error("Please enter a valid email address");
            return;
        }
        if (!phone) {
            toast.error("Phone is required");
            return;
        }
        const phoneRegex = /^[6-9]\d{9}$/;
        if (!phoneRegex.test(phone.trim())) {
            toast.error("Please enter a valid 10-digit mobile number");
            return;
        }
        if (!isEdit) {
            if (!password) {
                toast.error("Password is required");
                return;
            }
            if (password.length < 3) {
                toast.error("Password must be at least 3 characters long");
                return;
            }
            if (!confirmpasswod) {
                toast.error("Confirm Password is required");
                return;
            }
            if (password !== confirmpasswod) {
                toast.error("Password and Confirm Password do not match!");
                return;
            }
        }

        if (specialization.length === 0) {
            toast.error("Please select at least one specialization!");
            return;
        }

        setSubmitLoader(true);
        try {
            const formdata = new FormData();
            if (isEdit) {
                formdata.append("id", doctor.id);
            }
            formdata.append("name", name);
            formdata.append("email", email);
            formdata.append("phone", phone);
            formdata.append("password", password);
            formdata.append("confirm_password", confirmpasswod);
            specialization.forEach((item) => {
                formdata.append("specialization[]", item);
            });

            const response = await axiosInstance.post('save_doctor', formdata);
            if (response.data.status === "success") {
                toast.success(response.data.message || "Doctor Save Successfully");
                setName("");
                setEmail("");
                setPhone("");
                setPassword("");
                setConfirmpassword("");
                setSpecialization([]);
                navigate('/doctor_list')
            } else {
                toast.error(response.data.message);
            }

        } catch (error) {
            console.log("Error is :", error.message);
            toast.error(error?.response?.data?.message || "Something went wrong. Please Try again")
        } finally {
            setSubmitLoader(false);
        }
    }


    return (
        <div className="container justify-content-center align-items-center p-3 g-2">

            <div className="row justify-content-center border rounded p-2 m-2 shadow-lg">

                <div className="col-md-12 p-2">

                    <form
                        onSubmit={handlesubmit}
                        className="row g-3"

                    >

                        {/* Basic Information */}
                        <div className="col-md-12 bg-light p-2">
                            <span className="text-info fs-5 fw-bold">
                                Basic Information
                            </span>
                        </div>

                        {/* Name */}
                        <div className="col-md-6">
                            <label htmlFor="inputName" className="form-label">
                                Name <span className="text-danger">*</span>
                            </label>

                            <input
                                type="text"
                                name="name"
                                className="form-control"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                id="inputName"
                            />

                            <small id="nameError" className="text-danger"></small>
                        </div>

                        {/* Email */}
                        <div className="col-md-6">
                            <label htmlFor="inputEmail4" className="form-label">
                                Email <span className="text-danger">*</span>
                            </label>

                            <input
                                type="email"
                                name="email"
                                className="form-control"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                id="inputEmail4"
                            />

                            <small id="emailError" className="text-danger"></small>
                        </div>

                        {/* Phone */}
                        <div className="col-md-6">
                            <label htmlFor="inputphone" className="form-label">
                                Phone <span className="text-danger">*</span>
                            </label>

                            <input
                                type="number"
                                name="phone"
                                className="form-control"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                id="inputphone"
                            />

                            <small id="phoneError" className="text-danger"></small>
                        </div>
                        {!isEdit && (
                            <>
                                {/* Password */}
                                <div className="col-md-6">
                                    <label htmlFor="inputPassword4" className="form-label">
                                        Password <span className="text-danger">*</span>
                                    </label>

                                    <input
                                        type="password"
                                        name="password"
                                        className="form-control"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        id="inputPassword4"
                                    />
                                </div>

                                {/* Confirm Password */}
                                <div className="col-md-12">
                                    <label
                                        htmlFor="inputConfirmPassword4"
                                        className="form-label"
                                    >
                                        Confirm Password <span className="text-danger">*</span>
                                    </label>

                                    <input
                                        type="password"
                                        name="confirm_password"
                                        className="form-control"
                                        id="inputConfirmPassword4"
                                        value={confirmpasswod}
                                        onChange={(e) => setConfirmpassword(e.target.value)}
                                    />
                                </div>
                            </>
                        )}


                        <div className="col-md-12">
                            <label className="form-label">
                                Specialization <span className="text-danger">*</span>
                            </label>

                            <div className="d-flex gap-4 flex-wrap">

                                {specializationList.map((item) => (
                                    <div className="form-check" key={item.id}>
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            name="specialization[]"
                                            value={item.id}
                                            id={`spec_${item.id}`}
                                            checked={specialization.includes(String(item.id))}
                                            onChange={handleSpecialization}
                                        />

                                        <label
                                            className="form-check-label"
                                            htmlFor={`spec_${item.id}`}
                                        >
                                            {item.name}
                                        </label>
                                    </div>
                                ))}

                            </div>
                        </div>

                        {/* Buttons */}
                        <div className="col-md-6 ">
                            <a href="/doctor_list" className="btn btn-primary fw-bold">
                                Back <i className="fa-solid fa-chevron-right"></i>
                            </a>
                        </div>
                        <div className="col-md-6 text-end">
                            <button type="submit" className="btn btn-primary" disabled={submitLoader}>
                                {submitLoader ? "Please Wait..." : isEdit ? "Update" : "Register"}
                            </button>
                        </div>

                    </form>

                </div>
            </div >
        </div >
    );
}
