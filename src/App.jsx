import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import LoginPage from './pages/LoginPage';
import Dashbord from './pages/Dashbord';
import DoctorRegistrationForm from './pages/DoctorRegistrationForm';
import DoctorList from './pages/DoctorList';
import PatientRegistrationForm from './pages/PatientRegistrationForm';
import PatientList from './pages/PatientList';
import ChangePassword from './pages/ChangePassword';
import PatientviewPage from './pages/PatientviewPage';

import { ToastContainer } from 'react-toastify';
import DoctorviewPage from './pages/DoctorviewPage';
import DoctorChatPanel from './components/DoctorChatPanel';
import PatientDashboard from './pages/PatientDashboard';
import ForgetPassword from './pages/ForgetPassword';
import ResetPassword from './pages/ResetPassword';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Layout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/forget-password" element={<ForgetPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                    {/* Protected Routes */}


                    <Route element={<ProtectedRoute />}>

                        <Route path="/dashbord" element={<Dashbord />} />
                        <Route path="/doctor_form" element={<DoctorRegistrationForm />} />
                        <Route path="/doctor_list" element={<DoctorList />} />
                        <Route path="/patient_form" element={<PatientRegistrationForm />} />
                        <Route path="/patient_list" element={<PatientList />} />
                        <Route path="/change_password" element={<ChangePassword />} />
                        <Route path="/patient_view" element={<PatientviewPage />} />
                        <Route path="/doctor_view" element={<DoctorviewPage />} />
                        <Route path="/doctor_chat" element={<DoctorChatPanel doctorId={localStorage.getItem('user_id')} />} />
                        <Route path="/patient_dashboard" element={<PatientDashboard />} />

                    </Route>
                </Route>

            </Routes>

            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                pauseOnHover
                theme="colored"
            />
        </BrowserRouter>
    );
}

export default App;