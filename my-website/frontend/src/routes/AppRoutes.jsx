import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { useAuth } from '../context/AuthContext';

// Pages
import Home from '../pages/public/Home';
import Login from '../pages/public/Login';
import Signup from '../pages/public/Signup';
import Books from '../pages/public/Books';
import Courses from '../pages/public/Courses';
import MatchMaking from '../pages/private/MatchMaking';
import Profile from '../pages/private/Profile';
import CreateProfile from '../pages/private/CreateProfile';
import EditProfile from '../pages/private/EditProfile';
import ApprovalStatus from '../pages/private/ApprovalStatus';
import MyMatches from '../pages/private/MyMatches';
import CourseContent from '../pages/private/CourseContent'; // Added import
import AdminDashboard from '../pages/admin/AdminDashboard'; // Single dashboard


// Auth Components
const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <div>Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    return children;
};

const AdminRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading session...</div>;

    // Failsafe for the main admin email
    const isMainAdmin = user?.email === 'rohit@gmail.com';

    if (!user || (!user.is_admin && !isMainAdmin)) {
        console.warn("AdminRoute: Access denied for user", user?.email);
        return <Navigate to="/" />;
    }
    return children;
};

export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Layout />}>
                {/* Public Routes */}
                <Route index element={<Home />} />
                <Route path="login" element={<Login />} />
                <Route path="signup" element={<Signup />} />
                <Route path="courses" element={<Courses />} />
                <Route path="books" element={<Books />} />

                {/* Private Routes */}
                <Route path="matches" element={
                    <PrivateRoute>
                        <MatchMaking />
                    </PrivateRoute>
                } />

                <Route path="matchmaking" element={<Navigate to="/matches" />} />

                {/* Dynamic Profile Route */}
                <Route path="profile">
                    <Route index element={
                        <PrivateRoute>
                            <Profile />
                        </PrivateRoute>
                    } />
                    <Route path="edit" element={
                        <PrivateRoute>
                            <EditProfile />
                        </PrivateRoute>
                    } />
                    <Route path="edit/:id" element={
                        <PrivateRoute>
                            <EditProfile />
                        </PrivateRoute>
                    } />
                    <Route path=":id" element={
                        <PrivateRoute>
                            <Profile />
                        </PrivateRoute>
                    } />
                </Route>

                <Route path="create-profile" element={
                    <PrivateRoute>
                        <CreateProfile />
                    </PrivateRoute>
                } />
                <Route path="approval-status" element={
                    <PrivateRoute>
                        <ApprovalStatus />
                    </PrivateRoute>
                } />

                <Route path="my-matches" element={
                    <PrivateRoute>
                        <MyMatches />
                    </PrivateRoute>
                } />
                <Route path="course-content/:courseId" element={
                    <PrivateRoute>
                        <CourseContent />
                    </PrivateRoute>
                } />
                <Route path="shortlist" element={<Navigate to="/my-matches" />} />
            </Route>

            {/* Admin Routes - Managed via Dashboard Tabs */}
            <Route path="/admin" element={
                <AdminRoute>
                    <AdminDashboard />
                </AdminRoute>
            } />

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
}
