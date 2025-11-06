import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import '@/App.css';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import RegisterPage from '@/pages/RegisterPage';
import TouristDashboard from '@/pages/TouristDashboard';
import AuthorityDashboard from '@/pages/AuthorityDashboard';
import LandingPage from '@/pages/LandingPage';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const apiClient = axios.create({
  baseURL: API,
  headers: {
    'Content-Type': 'application/json',
  },
});

function App() {
  const [currentTourist, setCurrentTourist] = useState(null);

  useEffect(() => {
    // Check for stored tourist session
    const storedTourist = localStorage.getItem('current_tourist');
    if (storedTourist) {
      setCurrentTourist(JSON.parse(storedTourist));
    }
  }, []);

  const handleRegister = (tourist) => {
    setCurrentTourist(tourist);
    localStorage.setItem('current_tourist', JSON.stringify(tourist));
    toast.success('Registration successful!');
  };

  const handleLogout = () => {
    setCurrentTourist(null);
    localStorage.removeItem('current_tourist');
    toast.success('Logged out successfully');
  };

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route 
            path="/register" 
            element={<RegisterPage onRegister={handleRegister} />} 
          />
          <Route 
            path="/dashboard" 
            element={
              currentTourist ? (
                <TouristDashboard tourist={currentTourist} onLogout={handleLogout} />
              ) : (
                <Navigate to="/register" replace />
              )
            } 
          />
          <Route path="/authority" element={<AuthorityDashboard />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default App;
