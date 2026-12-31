
import React, { useState } from "react";
import Footer from '../components/Footer'

export default function Home() {
    const [openIndex, setOpenIndex] = useState("");
    const handleaccrodianopen = (index) => {
        setOpenIndex((prevIndex) => (prevIndex === index ? "" : index));
    }
    return (
        <>
            <div className="container-fluid hero-section">
                <div className="row">
                    <div className="col-md-12">

                        <div className="row">
                            <div className="container p-5">
                                <div className="row">

                                    <div className="col-md-6 p-5 m-5">

                                        <span className="text-white letterspace">
                                            A welcoming practice. A considered visit.
                                        </span>

                                        <h1 className="text-white fw-bold fontfaimaly">
                                            Clear conversations.
                                            <br />
                                            Time for your
                                            <br />
                                            questions.
                                        </h1>

                                        <p className="text-white fw-semibold">
                                            Thoughtful arrangements and useful information
                                            around the next visit.
                                        </p>

                                        <div className="d-md-flex gap-3">

                                            <div>
                                                <button className="btn btn-info p-3">
                                                    Explore the department

                                                    <span className="fw-bold ms-3">
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            width="16"
                                                            height="16"
                                                            fill="currentColor"
                                                            className="bi bi-arrow-up-right"
                                                            viewBox="0 0 16 16"
                                                        >
                                                            <path
                                                                fillRule="evenodd"
                                                                d="M14 2.5a.5.5 0 0 0-.5-.5h-6a.5.5 0 0 0 0 1h4.793L2.146 13.146a.5.5 0 0 0 .708.708L13 3.707V8.5a.5.5 0 0 0 1 0z"
                                                            />
                                                        </svg>
                                                    </span>
                                                </button>
                                            </div>

                                            <div>
                                                <button className="btncolor p-3">
                                                    Your first visit

                                                    <span className="fw-bold ms-3">
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            width="16"
                                                            height="16"
                                                            fill="currentColor"
                                                            className="bi bi-arrow-up-right"
                                                            viewBox="0 0 16 16"
                                                        >
                                                            <path
                                                                fillRule="evenodd"
                                                                d="M14 2.5a.5.5 0 0 0-.5-.5h-6a.5.5 0 0 0 0 1h4.793L2.146 13.146a.5.5 0 0 0 .708.708L13 3.707V8.5a.5.5 0 0 0 1 0z"
                                                            />
                                                        </svg>
                                                    </span>
                                                </button>
                                            </div>

                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                    </div>

                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            <div className="container-fluid p-0">
                <div className="row">
                    <div className="col-md-12">
                        <div className="row">
                            <div className="container p-5">
                                <div className="row px-5 mx-5">

                                    <div className="col-md-4 p-4">
                                        <div className="mb-2 sectiontwoicon">
                                            <i className="fa-regular fa-comment"></i>
                                        </div>

                                        <div className="sectiontwoheader mb-1">
                                            Clear introductions
                                        </div>

                                        <p>
                                            A useful route for general questions about the practice.
                                        </p>
                                    </div>

                                    <div className="col-md-4 p-4">
                                        <div className="mb-2 sectiontwoicon">
                                            <i className="fa-regular fa-calendar-days"></i>
                                        </div>

                                        <div className="sectiontwoheader mb-1">
                                            Considered arrangements
                                        </div>

                                        <p>
                                            Know where to ask about opening times and your visit.
                                        </p>
                                    </div>

                                    <div className="col-md-4 p-4">
                                        <div className="mb-2 sectiontwoicon">
                                            <i className="fa-solid fa-users"></i>
                                        </div>

                                        <div className="sectiontwoheader mb-1">
                                            A welcoming team
                                        </div>

                                        <p>
                                            Understand the different roles around the practice.
                                        </p>
                                    </div>

                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            <div className="container-fluid p-0 backgroundcolor">
                <div className="row">
                    <div className="col-md-12">

                        <div className="row">
                            <div className="container p-5">
                                <div className="row px-5 mx-5">

                                    <div className="col-md-6 px-4">
                                        <div className="image-box">
                                            <img
                                                src="about-bg.avif"
                                                alt="About Hospital"
                                                width="1072"
                                                height="615"
                                            />
                                        </div>
                                    </div>

                                    <div className="col-md-6">

                                        <span className="sectionthreetite">
                                            Welcome to the practice
                                        </span>

                                        <h1 className="sectionthreeheader">
                                            Clear conversations.
                                            <br />
                                            Time for your
                                            <br />
                                            questions.
                                        </h1>

                                        <p>
                                            A welcoming practice concept with clear information,
                                            thoughtful arrangements and room for your questions
                                            before a visit.
                                        </p>

                                        <div className="d-md-flex gap-3">
                                        </div>

                                    </div>

                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            <div className="container-fluid p-0">
                <div className="row">
                    <div className="col-md-12">

                        <div className="row">
                            <div className="container p-5">
                                <div className="row px-5 mx-5">

                                    <div className="sectionthreetite">
                                        Our departments
                                    </div>

                                    <h1 className="sectionthreeheader">
                                        A clearer place to begin.
                                    </h1>

                                    <div className="row pt-4">

                                        {/* General Practice */}
                                        <div className="col-md-4">
                                            <div className="border p-4 py-5 rounded service-box">

                                                <div className="mb-2 sectionthfouricon">
                                                    <i className="fa-solid fa-stethoscope"></i>
                                                </div>

                                                <div className="sectionthreetite">
                                                    General practice
                                                </div>

                                                <div className="sectiontwoheader mb-1">
                                                    General practice
                                                </div>

                                                <p className="fontfaimaly">
                                                    An introduction to the general consultation
                                                    arrangements and the way a first visit is organised.
                                                </p>

                                            </div>
                                        </div>

                                        {/* Diagnostics */}
                                        <div className="col-md-4">
                                            <div className="border p-4 py-5 rounded service-box">

                                                <div className="mb-2 sectionthfouricon">
                                                    <i className="fa-solid fa-microscope"></i>
                                                </div>

                                                <div className="sectionthreetite">
                                                    Diagnostics
                                                </div>

                                                <div className="sectiontwoheader mb-1">
                                                    Diagnostic services
                                                </div>

                                                <p className="fontfaimaly">
                                                    Ask about the department, the available visit
                                                    information and the appropriate way to arrange
                                                    an introduction.
                                                </p>

                                            </div>
                                        </div>

                                        {/* Dental Visits */}
                                        <div className="col-md-4">
                                            <div className="border p-4 py-5 rounded service-box">

                                                <div className="mb-2 sectionthfouricon">
                                                    <i className="fa-regular fa-face-smile"></i>
                                                </div>

                                                <div className="sectionthreetite">
                                                    Dental visits
                                                </div>

                                                <div className="sectiontwoheader mb-1">
                                                    Dental department
                                                </div>

                                                <p className="fontfaimaly">
                                                    A clear route for general questions about the
                                                    practice’s dental visit arrangements, this is
                                                    for your service.
                                                </p>

                                            </div>
                                        </div>

                                    </div>

                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            <div className="container-fluid p-0 sectionfivebackgroundcolor">
                <div className="row">
                    <div className="col-md-12">

                        <div className="row">
                            <div className="container p-5">
                                <div className="row px-5 mx-5">

                                    <div className="col-md-4 px-4 borderleft">
                                        <div>
                                            <strong className="fontfaimaly text-white headingfont-size">
                                                3
                                            </strong>

                                            <p className="text-white fontfaimaly">
                                                Illustrative departments
                                            </p>
                                        </div>
                                    </div>

                                    <div className="col-md-4 px-4 borderleft">
                                        <div>
                                            <strong className="fontfaimaly text-white headingfont-size">
                                                4
                                            </strong>

                                            <p className="text-white fontfaimaly">
                                                Practice team roles
                                            </p>
                                        </div>
                                    </div>

                                    <div className="col-md-4 px-4 borderleft">
                                        <div>
                                            <strong className="fontfaimaly text-white headingfont-size">
                                                1
                                            </strong>

                                            <p className="text-white fontfaimaly">
                                                Useful first conversation
                                            </p>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            <div className="container-fluid p-0">
                <div className="row">
                    <div className="col-md-12">

                        <div className="row">
                            <div className="container p-5">
                                <div className="row px-5 mx-5">

                                    <div className="sectionthreetite">
                                        Your first visit
                                    </div>

                                    <h1 className="sectionthreeheader">
                                        Know where to ask.
                                    </h1>

                                    <div className="row pt-4">

                                        {/* Step 01 */}
                                        <div className="col-md-4">
                                            <div className="py-5 border-top">

                                                <div className="sectionthreetite">
                                                    01
                                                </div>

                                                <div className="sectiontwoheader mb-1">
                                                    Ask about the arrangements
                                                </div>

                                                <p className="fontfaimaly mt-3">
                                                    Reception can explain opening times,
                                                    access and the way an appointment is made.
                                                </p>

                                            </div>
                                        </div>

                                        {/* Step 02 */}
                                        <div className="col-md-4">
                                            <div className="py-5 border-top">

                                                <div className="sectionthreetite">
                                                    02
                                                </div>

                                                <div className="sectiontwoheader mb-1">
                                                    Know what to prepare
                                                </div>

                                                <p className="fontfaimaly mt-3">
                                                    Confirm which documents and practical details
                                                    the practice needs through its approved channels.
                                                </p>

                                            </div>
                                        </div>

                                        {/* Step 03 */}
                                        <div className="col-md-4">
                                            <div className="py-5 border-top">

                                                <div className="sectionthreetite">
                                                    03
                                                </div>

                                                <div className="sectiontwoheader mb-1">
                                                    Bring your questions
                                                </div>

                                                <p className="fontfaimaly mt-3">
                                                    Personal care questions belong in a direct
                                                    conversation with an appropriate qualified
                                                    professional.
                                                </p>

                                            </div>
                                        </div>

                                    </div>

                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>


            <div className="container-fluid p-0 mb-5">
                <div className="row">
                    <div className="col-md-12">

                        <div className="row">
                            <div className="container px-5">
                                <div className="row px-5 mx-5">

                                    <div className="sectionthreetite">
                                        A few useful answers
                                    </div>

                                    <h1 className="sectionthreeheader">
                                        Before the next step.
                                    </h1>

                                    <div className="row mx-5 px-5">
                                        <div className="col-md-12">

                                            <div className="row">
                                                <div className="col-md-6 text-start fw-bold align-middle p-0">
                                                    How do I arrange a visit?
                                                </div>

                                                <div
                                                    className="col-md-6 text-end align-middle fw-bold fs-5 p-0"
                                                    id="firsttoggleIcon"
                                                     onClick={()=> handleaccrodianopen(0)}
                                                >
                                                    <span className="pointer">  {openIndex === 0 ? "−" : "+"}</span>
                                                </div>

                                                    {(openIndex === 0) && (

                                                <div >
                                                    <p className="text-opacity">
                                                        Ask reception about the practice’s arrangements and the appropriate way to make an appointment. This demonstration does not book visits.
                                                    </p>
                                                </div>
                                                    )}

                                                <hr className="opacity-25 mt-1" />
                                            </div>

                                            <div className="row">
                                                <div className="col-md-6 text-start fw-bold align-middle p-0">
                                                    Can I send personal care information here?
                                                </div>

                                                <div
                                                    className="col-md-6 text-end align-middle fw-bold fs-5 p-0"
                                                    id="secondtoggleIcon"
                                                    onClick={()=> handleaccrodianopen(1)}
                                                >
                                                    <span className="pointer">  {openIndex === 1 ? "−" : "+"}</span>
                                                </div>
                                               {(openIndex === 1) && (
                                                 <div >
                                                    <p className="text-opacity">
                                                        Please use the practice’s approved channels and an appropriate direct conversation. The demo enquiry form is for general administrative questions.
                                                    </p>
                                                </div>

                                               )}                                             
                                                <hr className="opacity-25 mt-1" />
                                            </div>

                                            <div className="row">
                                                <div className="col-md-6 text-start fw-bold align-middle p-0">
                                                    Where can I ask about fees?
                                                </div>

                                                <div
                                                    className="col-md-6 text-end align-middle fw-bold fs-5 p-0"
                                                    id="thirdtoggleIcon"
                                                     onClick={()=> handleaccrodianopen(2)}
                                                >
                                                    <span className="pointer">  {openIndex === 2 ? "−" : "+"}</span>
                                                </div>

                                                    {(openIndex === 2) && (

                                                <div>
                                                    <p className="text-opacity">
                                                        Reception can explain current arrangements and direct personal questions to the appropriate qualified professional.
                                                    </p>
                                                </div>
                                                    )}
                                            </div>

                                        </div>
                                    </div>

                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
             <Footer/>

        </>
    );
}
