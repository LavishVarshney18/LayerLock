import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import AuthMfa from './pages/AuthMfa';
import DashboardLayout from './components/DashboardLayout';
import Employee from './pages/Employee';
import Technician from './pages/Technician';
import Supervisor from './pages/Supervisor';
import Manager from './pages/Manager';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/mfa" element={<AuthMfa />} />

                {/* Protected Dashboard Routes */}
                <Route element={<DashboardLayout />}>
                    <Route element={<ProtectedRoute allowedRoles={['employee']} />}>
                        <Route path="/employee" element={<Employee />} />
                    </Route>
                    <Route element={<ProtectedRoute allowedRoles={['technician']} />}>
                        <Route path="/technician" element={<Technician />} />
                    </Route>
                    <Route element={<ProtectedRoute allowedRoles={['supervisor']} />}>
                        <Route path="/supervisor" element={<Supervisor />} />
                    </Route>
                    <Route element={<ProtectedRoute allowedRoles={['manager']} />}>
                        <Route path="/manager" element={<Manager />} />
                    </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
