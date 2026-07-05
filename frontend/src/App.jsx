import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import FarmerDashboard from './pages/FarmerDashboard';
import CropManagement from './pages/CropManagement';
import Recommendations from './pages/Recommendations';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import KrishiGyan from './pages/KrishiGyan';
import RegistrationRejected from './pages/RegistrationRejected';
import RegistrationPending from './pages/RegistrationPending';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/registration-rejected" element={<RegistrationRejected />} />
      <Route path="/registration-pending" element={<RegistrationPending />} />

      {/* Farmer routes */}
      <Route path="/dashboard" element={<ProtectedRoute role="farmer"><FarmerDashboard /></ProtectedRoute>} />
      <Route path="/crops" element={<ProtectedRoute role="farmer"><CropManagement /></ProtectedRoute>} />
      <Route path="/recommendations" element={<ProtectedRoute role="farmer"><Recommendations /></ProtectedRoute>} />
      <Route path="/krishi-gyan" element={<ProtectedRoute role="farmer"><KrishiGyan /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute role="farmer"><Profile /></ProtectedRoute>} />

      {/* Admin routes */}
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
