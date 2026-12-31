
import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axiosInstance from "../helpers/axiosInstance";
import { toast } from "react-toastify";
import Loader from "../components/Loader";
import { DOC_BASE_URL } from "../api";

export default function PatientRegistrationForm() {
    const navigate = useNavigate();
    const location = useLocation();

    const patient = location.state?.patient;
    const isEdit = Boolean(patient?.id);
    const user_id = localStorage.getItem('user_id');
    const user_role = localStorage.getItem('user_role');
    const user_name = localStorage.getItem('user_name');

    const [photoPath, setPhotoPath] = useState(patient?.photo || "");
    const [photoLoader, setPhotoLoader] = useState(false);



    const initialFormData = {
        name: "",
        email: "",
        phone: "",
        age: "",
        address: "",
        doctor_id: "",
        password: "",
        confirm_password: "",
        gender: "",
        maritalstatus: "",
        photo: null,
        companyname: "",
        plan_name: "",
        insurancestartdate: "",
        insuranceEnddate: "",
        declaration: []
    };

    const [formData, setFormData] = useState(initialFormData);
    const [submitLoader, setSubmitLoader] = useState(false);
    const [doctorData, setDoctorData] = useState([]);
    const [doctorLoader, setDoctorLoader] = useState(false);

    useEffect(() => {
        if (patient) {
            setFormData({
                name: patient.name || "",
                email: patient.email || "",
                phone: patient.phone || "",
                age: patient.age || "",
                address: patient.address || "",
                doctor_id: String(patient.doctor_id || ""),
                password: patient.password,
                confirm_password: patient.confirm_password,
                gender: patient.gender || "",
                maritalstatus: patient.maritalstatus || "",
                photo: null,
                companyname: patient.companyname || "",
                plan_name: patient.plan_name || "",
                insurancestartdate: patient.insurancestartdate
                    ? patient.insurancestartdate.substring(0, 10)
                    : "",
                insuranceEnddate: patient.insuranceEnddate
                    ? patient.insuranceEnddate.substring(0, 10)
                    : "",
                declaration: patient.declaration
                    ? patient.declaration.split(",").map(item => item.trim())
                    : []
            });
        }
    }, [patient]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // const handlePhoto = (e) => {
    //     const file = e.target.files?.[0] || null;

    //     setFormData((prev) => ({
    //         ...prev,
    //         photo: file
    //     }));
    // };

    const handleDeclaration = (e) => {
        const { value, checked } = e.target;

        setFormData((prev) => ({
            ...prev,
            declaration: checked
                ? [...prev.declaration, value]
                : prev.declaration.filter((item) => item !== value)
        }));
    };

    const fetchDoctorDropdown = async () => {
        try {
            setDoctorLoader(true);

            const response = await axiosInstance.get("doctor_dropdown");

            if (response.data.status === "success") {
                setDoctorData(response.data.data || []);
            } else {
                toast.error(response.data.message || "Doctor list not found");
            }
        } catch (error) {
            console.log("Doctor Dropdown Error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to load doctor list"
            );
        } finally {
            setDoctorLoader(false);
        }
    };

    useEffect(() => {
        fetchDoctorDropdown();
    }, []);

    // Submit patient form
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (submitLoader) return;
        if (!formData.name) {
            toast.error("Name is required");
            return;
        }
        if (!formData.email) {
            toast.error("Email is required");
            return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email.trim())) {
            toast.error("Please enter a valid email address");
            return;
        }
        if (!formData.phone) {
            toast.error("Phone is required");
            return;
        }
        const phoneRegex = /^[6-9]\d{9}$/;
        if (!phoneRegex.test(formData.phone.trim())) {
            toast.error("Please enter a valid 10-digit mobile number");
            return;
        }
        if (!formData.age) {
            toast.error("Age is required");
            return;
        }
        if (!formData.address) {
            toast.error("Address is required");
            return;
        }
        if (!formData.doctor_id) {
            toast.error("Doctor is required");
            return;
        }
        if (!formData.password && !patient?.id) {
            toast.error("Password is required");
            return;
        }
        if (!formData.confirm_password && !patient?.id) {
            toast.error("Confirm Password is required");
            return;
        }
        if ((formData.password !== formData.confirm_password) && !patient?.id) {
            toast.error("Password and Confirm Password is required Same");
            return;
        }
        if (!formData.gender) {
            toast.error("Gender is required");
            return;
        }
        if (!formData.maritalstatus) {
            toast.error("Marital status is required");
            return;
        }
        if (!formData.maritalstatus) {
            toast.error("Marital status is required");
            return;
        }

        if (formData.declaration.length !== 4) {
            toast.error("All declarations must be checked");
            return;
        }

        try {
            setSubmitLoader(true);
            const formdata = new FormData();
            formdata.append("name", formData.name);
            formdata.append("email", formData.email);
            formdata.append("phone", formData.phone);
            formdata.append("age", formData.age);
            formdata.append("address", formData.address);
            formdata.append("doctor_id", formData.doctor_id);
            if (!patient?.id) {
                formdata.append("password", formData.password);
                formdata.append("confirm_password", formData.confirm_password);
            }

            formdata.append("gender", formData.gender);
            formdata.append("maritalstatus", formData.maritalstatus);
         
                formdata.append("photo", photoPath);
           
            formdata.append("companyname", formData.companyname);
            formdata.append("plan_name", formData.plan_name);
            formdata.append(
                "insurancestartdate",
                formData.insurancestartdate
            );
            formdata.append(
                "insuranceEnddate",
                formData.insuranceEnddate
            );

            formData.declaration.forEach((item) => {
                formdata.append("declaration[]", item);
            });
            if (patient?.id) {
                formdata.append("id", patient?.id);
            }

            const response = await axiosInstance.post(
                "patient_save",
                formdata
            );

            if (response.data.status === "success") {
                toast.success(
                    response.data.message ||
                    "Patient Registered Successfully"
                );

                setFormData(initialFormData);

                navigate("/patient_list");
            } else {
                toast.error(
                    response.data.message || "Patient registration failed"
                );
            }
        } catch (error) {
            console.log("Patient Registration Error:", error);

            toast.error(
                error.response?.data?.message ||
                "Something went wrong. Please try again"
            );
        } finally {
            setSubmitLoader(false);
        }
    };

    const handlePhoto = async (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowed = ["image/jpeg", "image/png"];

        if (!allowed.includes(file.type)) {
            toast.error("Only JPEG and PNG images are allowed");
            e.target.value = "";
            return;
        }

        try {
            setPhotoLoader(true);
            const uploadData = new FormData();
            uploadData.append("photo", file);
            const response = await axiosInstance.post(
                "patient_photo_presignedurl",
                uploadData
            );
            if (response.data.status !== "success") {
                toast.error(response.data.message || "Unable to generate upload URL");
                return;
            }

            const { filePath } = response.data;
            setPhotoPath(filePath);
            toast.success("Photo uploaded successfully");

        } catch (error) {
            console.log("Photo Upload Error:", error);
            toast.error(
                error.response?.data?.message || "Photo upload failed"
            );
        } finally {
            setPhotoLoader(false);
        }
    };

    return (
        <>{
            doctorLoader && (
                <Loader />
            )
        }
            <div className="container justify-content-center align-items-center p-3 g-2">

                <div className="row justify-content-center border rounded p-2 m-2 shadow-lg">

                    <div className="col-md-12 p-2">

                        <form
                            onSubmit={handleSubmit}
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
                                    id="inputName"
                                    name="name"
                                    className="form-control"
                                    placeholder="Enter patient name"
                                    value={formData.name}
                                    onChange={handleChange}

                                />
                            </div>

                            {/* Email */}
                            <div className="col-md-6">
                                <label htmlFor="inputEmail4" className="form-label">
                                    Email <span className="text-danger">*</span>
                                </label>

                                <input
                                    type="email"
                                    id="inputEmail4"
                                    name="email"
                                    className="form-control"
                                    placeholder="Enter email"
                                    value={formData.email}
                                    onChange={handleChange}

                                />
                            </div>

                            {/* Phone */}
                            <div className="col-md-6">
                                <label htmlFor="inputphone" className="form-label">
                                    Phone <span className="text-danger">*</span>
                                </label>

                                <input
                                    type="tel"
                                    id="inputphone"
                                    name="phone"
                                    className="form-control"
                                    placeholder="Enter phone number"
                                    value={formData.phone}
                                    onChange={handleChange}

                                />
                            </div>

                            {/* Age */}
                            <div className="col-md-6">
                                <label htmlFor="inputAge" className="form-label">
                                    Age <span className="text-danger">*</span>
                                </label>

                                <input
                                    type="number"
                                    id="inputAge"
                                    name="age"
                                    className="form-control"
                                    placeholder="Enter age"
                                    min="0"
                                    value={formData.age}
                                    onChange={handleChange}

                                />
                            </div>

                            {/* Address */}
                            <div className="col-md-12">
                                <label htmlFor="inputAddress" className="form-label">
                                    Address <span className="text-danger">*</span>
                                </label>

                                <input
                                    type="text"
                                    id="inputAddress"
                                    name="address"
                                    className="form-control"
                                    placeholder="Enter address"
                                    value={formData.address}
                                    onChange={handleChange}

                                />
                            </div>

                            {/* Doctor Selection */}
                            <div className="col-md-12">
                                <label htmlFor="inputDoctor" className="form-label">
                                    Doctor <span className="text-danger">*</span>
                                </label>

                                <select
                                    id="inputDoctor"
                                    name="doctor_id"
                                    className="form-select"
                                    value={formData.doctor_id}
                                    onChange={handleChange}

                                >
                                    <option value="">Select Doctor</option>

                                    {doctorData.map((item) => (
                                        <option key={item.id} value={String(item.id)}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            {!patient?.id && (
                                <div className="col-md-6">
                                    <label htmlFor="inputPassword" className="form-label">
                                        Password <span className="text-danger">*</span>
                                    </label>

                                    <input
                                        type="password"
                                        id="inputPassword"
                                        name="password"
                                        className="form-control"
                                        placeholder="Enter password"
                                        value={formData.password}
                                        onChange={handleChange}

                                    />
                                </div>
                            )}
                            {!patient?.id && (
                                <div className="col-md-6">
                                    <label htmlFor="inputConfirmPassword" className="form-label">
                                        Confirm Password <span className="text-danger">*</span>
                                    </label>

                                    <input
                                        type="password"
                                        id="inputConfirmPassword"
                                        name="confirm_password"
                                        className="form-control"
                                        placeholder="Enter confirm password"
                                        value={formData.confirm_password}
                                        onChange={handleChange}

                                    />
                                </div>
                            )}


                            {/* Gender */}
                            <div className="col-md-12">
                                <label className="form-label d-block">
                                    Gender <span className="text-danger">*</span>
                                </label>

                                <div className="d-flex gap-4">

                                    <div className="form-check">
                                        <input
                                            type="radio"
                                            className="form-check-input"
                                            name="gender"
                                            id="male"
                                            value="Male"
                                            checked={formData.gender === "Male"}
                                            onChange={handleChange}

                                        />

                                        <label
                                            className="form-check-label"
                                            htmlFor="male"
                                        >
                                            Male
                                        </label>
                                    </div>

                                    <div className="form-check">
                                        <input
                                            type="radio"
                                            className="form-check-input"
                                            name="gender"
                                            id="female"
                                            value="Female"
                                            checked={formData.gender === "Female"}
                                            onChange={handleChange}

                                        />

                                        <label
                                            className="form-check-label"
                                            htmlFor="female"
                                        >
                                            Female
                                        </label>
                                    </div>

                                </div>
                            </div>

                            {/* Marital Status */}
                            <div className="col-md-12">
                                <label className="form-label d-block">
                                    Marital Status <span className="text-danger">*</span>
                                </label>

                                <div className="d-flex gap-4 flex-wrap">

                                    {["married", "single", "divorced", "widowed"].map(
                                        (item) => (
                                            <div className="form-check" key={item}>
                                                <input
                                                    type="radio"
                                                    className="form-check-input"
                                                    name="maritalstatus"
                                                    value={item}
                                                    id={item}
                                                    checked={
                                                        formData.maritalstatus === item
                                                    }
                                                    onChange={handleChange}

                                                />

                                                <label
                                                    htmlFor={item}
                                                    className="form-check-label text-capitalize"
                                                >
                                                    {item}
                                                </label>
                                            </div>
                                        )
                                    )}

                                </div>
                            </div>

                            {/* Upload Photo */}
                            <div className="col-md-6">
                                <label htmlFor="inputphoto" className="form-label">
                                    Upload Photo
                                </label>

                                <input
                                    type="file"
                                    id="inputphoto"
                                    name="photo"
                                    className="form-control"
                                    accept="image/*"
                                    onChange={handlePhoto}
                                />
                                {photoLoader && (
                                    <small className="text-primary">
                                        Uploading photo, please wait...
                                    </small>
                                )}
                                 {photoPath && (
                                    <div className="mt-2">
                                        <span>Current Photo: {photoPath}</span>

                                        <a
                                             href={`${DOC_BASE_URL}${photoPath}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn btn-info btn-sm ms-2"
                                        >
                                            View
                                        </a>
                                    </div>
                                )}


                                {(patient?.photo && !photoPath) && (
                                    <div className="mt-2">
                                        <span>Current Photo: {patient.photo}</span>

                                        <a
                                             href={`${DOC_BASE_URL}${patient.photo}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn btn-info btn-sm ms-2"
                                        >
                                            View
                                        </a>
                                    </div>
                                )}


                            </div>

                            {/* Insurance Information */}
                            <div className="col-md-12 bg-light p-2">
                                <span className="text-info fs-5 fw-bold">
                                    Insurance Information
                                </span>
                            </div>

                            {/* Company Name */}
                            <div className="col-md-6">
                                <label
                                    htmlFor="inputcompanyname"
                                    className="form-label"
                                >
                                    Company Name
                                </label>

                                <input
                                    type="text"
                                    id="inputcompanyname"
                                    name="companyname"
                                    className="form-control"
                                    placeholder="Enter company name"
                                    value={formData.companyname}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Plan */}
                            <div className="col-md-6">
                                <label
                                    htmlFor="inputplan_name"
                                    className="form-label"
                                >
                                    Plan
                                </label>

                                <input
                                    type="text"
                                    id="inputplan_name"
                                    name="plan_name"
                                    className="form-control"
                                    placeholder="Enter insurance plan"
                                    value={formData.plan_name}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Start Date */}
                            <div className="col-md-6">
                                <label
                                    htmlFor="inputstartdate"
                                    className="form-label"
                                >
                                    Start Date
                                </label>

                                <input
                                    type="date"
                                    id="inputstartdate"
                                    name="insurancestartdate"
                                    className="form-control"
                                    value={formData.insurancestartdate}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* End Date */}
                            <div className="col-md-6">
                                <label
                                    htmlFor="inputenddate"
                                    className="form-label"
                                >
                                    End Date
                                </label>

                                <input
                                    type="date"
                                    id="inputenddate"
                                    name="insuranceEnddate"
                                    className="form-control"
                                    min={formData.insurancestartdate || undefined}
                                    value={formData.insuranceEnddate}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Declaration */}
                            <div className="col-md-12 bg-light p-2">
                                <span className="text-info fs-5 fw-bold">
                                    Declaration
                                </span>
                            </div>

                            {[
                                {
                                    value: "information",
                                    label: "All information is true and correct."
                                },
                                {
                                    value: "documents",
                                    label: "All documents submitted are genuine."
                                },
                                {
                                    value: "insurance",
                                    label: "I agree to the insurance terms and conditions."
                                },
                                {
                                    value: "consent",
                                    label: "I authorize the hospital to use my information."
                                }
                            ].map((item) => (
                                <div className="col-md-12 form-check mb-2" key={item.value}>
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        name="declaration[]"
                                        value={item.value}
                                        id={item.value}
                                        checked={formData.declaration.includes(item.value)}
                                        onChange={handleDeclaration}
                                    />

                                    <label
                                        className="form-check-label"
                                        htmlFor={item.value}
                                    >
                                        {item.label}
                                    </label>
                                </div>
                            ))}

                            {/* Buttons */}
                            <div className="col-md-6">
                                <button
                                    type="button"
                                    className="btn btn-primary fw-bold"
                                    onClick={() => navigate("/patient_list")}
                                >
                                    Back <i className="fa-solid fa-chevron-right"></i>
                                </button>

                            </div>

                            <div className="col-md-6 text-end">
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={submitLoader || doctorLoader}
                                >
                                    {submitLoader
                                        ? "Please Wait..."
                                        : isEdit
                                            ? "Update Patient"
                                            : "Register"}
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            </div>
        </>

    );
}
