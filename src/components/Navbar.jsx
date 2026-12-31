
import React from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { closeChat } from "../helpers/chatSocket";
import ChatNotification from "./ChatNotification";
export default function Navbar() {
    const location = useLocation();

    const user_id = localStorage.getItem('user_id');
    const user_role = localStorage.getItem('user_role');
    const user_name = localStorage.getItem('user_name');

    const navigate = useNavigate();


    // const handleLogout = () => {
    //     localStorage.clear();
    //     navigate('/')
    // };

    const handleLogout = () => {
    closeChat();
    localStorage.clear();
    navigate("/");
};
    // const targetUrl = user_role === '3' ? '/' : '/dashbord';
    const targetUrl = '/';
    const isChangePassword = location.pathname === "/change_password";

    return (
        <header>
            <nav className="navbar navbar-expand-lg bg-body-tertiary fixed-top">
                <div className="container-fluid">

                    <a className="navbar-brand" href={targetUrl}>
                        <span className="text-primary fw-bold">
                            <i className="fa-solid fa-house-medical"></i> Hospital
                        </span>
                    </a>

                    <button
                        className="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#navbarNav"
                        aria-controls="navbarNav"
                        aria-expanded="false"
                        aria-label="Toggle navigation"
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className="collapse navbar-collapse" id="navbarNav">
                        <ul className="navbar-nav ms-auto">

                            {user_id && user_role === '2' && (
                                <li className="nav-item d-flex align-items-center">
                                    <ChatNotification doctorId={user_id} />
                                </li>
                            )}

                            {user_id && (
                                <li className="nav-item dropdown">
                                    <a
                                        className={`nav-link  fw-semibold  ${isChangePassword ? "active" : ""
                                            }`}
                                        href="#"
                                        role="button"
                                        data-bs-toggle="dropdown"
                                        aria-expanded="false"
                                    >
                                        {user_name ? user_name : "Admin"}
                                    </a>

                                    <ul className="dropdown-menu">
                                        <li>
                                            <button
                                                type="button"
                                                className="dropdown-item"
                                                onClick={handleLogout}
                                            >
                                                Logout
                                            </button>
                                        </li>
                                        <li>
                                            <NavLink
                                                to="/change_password"
                                                className="dropdown-item"
                                            >
                                                Change Password
                                            </NavLink>
                                        </li>
                                          <li>
                                            <NavLink
                                                to="/forget-password"
                                                className="dropdown-item"
                                            >
                                                Forget Password
                                            </NavLink>
                                        </li>
                                    </ul>
                                </li>
                            )}
                            {
                                user_id && (
                                    <li className="nav-item">
                                        <NavLink
                                            className="nav-link fw-semibold"
                                            to={
                                                user_role === "1" || user_role === "2"
                                                    ? "/dashbord"
                                                    : user_role === "3"
                                                        ? "/patient_dashboard"
                                                        : "/"
                                            }
                                        >
                                            Dashboard
                                        </NavLink>
                                    </li>
                                )
                            }



                            {!user_id && (
                                <li className="nav-item">
                                    <a className="nav-link fw-semibold loginbtn" href="/login">
                                        Login
                                    </a>
                                </li>

                            )}


                            {
                                user_id && user_role !== '3' && (
                                    <li className="nav-item">
                                        <NavLink
                                            to="/patient_list"
                                            className="nav-link fw-semibold"
                                        >
                                            Patient List
                                        </NavLink>
                                    </li>
                                )
                            }

                            {
                                (user_id && (user_role === '1')) && (

                                    <li className="nav-item">
                                        <NavLink
                                            to="/doctor_list"
                                            className="nav-link fw-semibold"
                                        >
                                            Doctor List
                                        </NavLink>
                                    </li>
                                )
                            }


                        </ul>
                    </div>
                </div>
            </nav>
        </header>
    );
}
