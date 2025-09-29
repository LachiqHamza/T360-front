// pages/EnqueteurLayout.tsx - CORRECTION DES LIENS
import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom'; // Ajout de Link
import EnqueteurTopBar from '../Components/EnqueteurTopBar';

// Composant temporaire pour debug
const MySurveysPage: React.FC = () => {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Mes Enquêtes</h1>
      <div className="bg-white p-6 rounded-lg shadow">
        <p>Interface Enquêteur - En construction</p>
      </div>
    </div>
  );
};

const EnqueteurLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <EnqueteurTopBar />
      <div className="flex">
        {/* Sidebar simplifié pour enquêteur */}
        <aside className="w-56 bg-white shadow-sm border-r border-gray-200 min-h-[calc(100vh-4rem)]">
          <nav className="p-4">
            <ul className="space-y-2">
              <li>
                <Link to="/my-surveys" className="flex items-center p-2 text-gray-700 hover:bg-gray-100 rounded-lg">
                  🗂️ Mes enquêtes
                </Link>
              </li>
            </ul>
          </nav>
        </aside>

        {/* Contenu principal */}
        <main className="flex-1">
          <Routes>
            <Route path="my-surveys" element={<MySurveysPage />} />
            <Route index element={<Navigate to="/my-surveys" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default EnqueteurLayout;