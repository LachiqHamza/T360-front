// pages/SupervisorLayout.tsx - CORRECTION DES LIENS
import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom'; // Ajout de Link
import SupervisorTopBar from '../Components/SupervisorTopBar';
import QuotaTracking from '../Components/QuotaTracking';

// Composant temporaire pour debug
const SurveysManagement: React.FC = () => {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Gestion des Enquêtes</h1>
      <div className="bg-white p-6 rounded-lg shadow">
        <p>Interface Superviseur - En construction</p>
        <div className="mt-4">
          <Link 
            to="/quotas/survey/9" 
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Voir les quotas de l'enquête 9
          </Link>
        </div>
      </div>
    </div>
  );
};

const SupervisorLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <SupervisorTopBar />
      <div className="flex">
        {/* Sidebar optionnel pour superviseur */}
        <aside className="w-64 bg-white shadow-sm border-r border-gray-200 min-h-[calc(100vh-4rem)]">
          <nav className="p-4">
            <ul className="space-y-2">
              <li>
                <Link to="/surveys" className="flex items-center p-2 text-gray-700 hover:bg-gray-100 rounded-lg">
                  📊 Gestion des enquêtes
                </Link>
              </li>
              <li>
                <Link to="/quotas/survey/9" className="flex items-center p-2 text-gray-700 hover:bg-gray-100 rounded-lg">
                  🎯 Suivi des quotas
                </Link>
              </li>
            </ul>
          </nav>
        </aside>

        {/* Contenu principal */}
        <main className="flex-1">
          <Routes>
            <Route path="quotas/survey/:surveyId" element={<QuotaTracking />} />
            <Route path="surveys" element={<SurveysManagement />} />
            <Route path="quotas" element={<Navigate to="/surveys" replace />} />
            <Route index element={<Navigate to="/surveys" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default SupervisorLayout;