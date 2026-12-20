import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Wrapper, Status } from "@googlemaps/react-wrapper";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import ProtectedRoute from '@/components/ProtectedRoute';

// Auth Pages
import CitizenLogin from './pages/auth/CitizenLogin';
import CitizenSignup from './pages/auth/CitizenSignup';
import PoliceLogin from './pages/auth/PoliceLogin';
import PoliceSignup from './pages/auth/PoliceSignup';
import AdminLogin from './pages/admin/AdminLogin';
import AdminSignup from './pages/admin/AdminSignup';

// Main Pages
import LandingPage from './pages/LandingPage';
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import PoliceInterface from './pages/police/PoliceInterface';
import PoliceAdmin from './pages/admin/PoliceAdmin';
import ReadOnlyPoliceInterface from './pages/police/ReadOnlyPoliceInterface';
import CitizenInterface from './pages/citizen/CitizenInterface';
import Profile from './pages/citizen/Profile';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const render = (status: Status) => {
  switch (status) {
    case Status.LOADING:
      return (
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900"></div>
        </div>
      );
    case Status.FAILURE:
      return (
        <Alert className="m-4">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Erreur lors du chargement de Google Maps. Vérifiez votre clé API.
          </AlertDescription>
        </Alert>
      );
    default:
      return null;
  }
};

function App() {
  return (
    <Wrapper 
      apiKey={GOOGLE_MAPS_API_KEY} 
      render={render as (status: Status) => React.ReactElement}
      libraries={["marker"]}
    >
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/citizen/dashboard" element={<CitizenDashboard />} />
          <Route path="/auth/citizen/login" element={<CitizenLogin />} />
          <Route path="/auth/citizen/signup" element={<CitizenSignup />} />
          <Route path="/auth/police/login" element={<PoliceLogin />} />
          <Route path="/auth/police/signup" element={<PoliceSignup />} />
          <Route path="/police/dashboard" element={<PoliceInterface />} />
          <Route 
            path="/police/admin" 
            element={
              <ProtectedRoute requiredRole="admin">
                <PoliceAdmin />
              </ProtectedRoute>
            } 
          />
          <Route path="/auth/admin/login" element={<AdminLogin />} />
          <Route path="/auth/admin/signup" element={<AdminSignup />} />
          <Route
            path="/police/dashboard/readonly"
            element={
              <ProtectedRoute requiredRole="admin">
                <ReadOnlyPoliceInterface />
              </ProtectedRoute>
            }
          />
          <Route path="/app" element={<CitizenInterface />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </Router>
    </Wrapper>
  );
}

export default App;