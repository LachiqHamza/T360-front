// App.tsx - AJOUT DE LA ROUTE UNAUTHORIZED
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import SupervisorLayout from './pages/SupervisorLayout';
import EnqueteurLayout from './pages/EnqueteurLayout';
import ProtectedRoute from './config/ProtectedRoute';
import { authService, type UserRole } from './services/authService';

// Composant pour la page non autorisée
const UnauthorizedPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">🚫</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Accès non autorisé</h1>
        <p className="text-gray-600 mb-6">
          Vous n'avez pas les permissions nécessaires pour accéder à cette page.
        </p>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const getUserLayout = (): React.ReactElement => {
    const role: UserRole | null = authService.getRole();
    
    console.log('Current user role:', role); // Debug
    
    switch (role) {
      case 'SUPERVISEUR':
        return <SupervisorLayout />;
      case 'ENQUETEUR':
        return <EnqueteurLayout />;
      default:
        return <Navigate to="/login" replace />;
    }
  };

  return (
    <Router>
      <Routes>
        {/* Routes publiques */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        
        {/* Routes protégées avec layout dynamique */}
        <Route 
          path="/*" 
          element={
            <ProtectedRoute>
              {getUserLayout()}
            </ProtectedRoute>
          } 
        />

        {/* Redirections par défaut */}
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
};

export default App;