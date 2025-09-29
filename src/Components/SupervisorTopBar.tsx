// components/SupervisorTopBar.tsx
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';

const SupervisorTopBar: React.FC = () => {
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const username = authService.getUsername();
  const user = {
    name: username ?? 'Superviseur', // Utilisation de l'opérateur de coalescence nulle
    email: username 
      ? `${username.toLowerCase().replace(/\s+/g, '.')}@entreprise.com` 
      : 'superviseur@entreprise.com',
    role: 'SUPERVISEUR' as const
  };

  const handleLogout = async (): Promise<void> => {
    await authService.logout();
    navigate('/login');
  };

  const toggleProfileMenu = (): void => {
    setIsProfileOpen(!isProfileOpen);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="bg-blue-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo et titre */}
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0">
              <h1 className="text-xl font-bold">
                Panel Superviseur
              </h1>
            </div>
            <div className="hidden md:block">
              <span className="bg-blue-500 px-2 py-1 rounded text-sm font-medium">
                SUPERVISEUR
              </span>
            </div>
          </div>

          {/* Section utilisateur */}
          <div className="flex items-center space-x-4">
            {/* Indicateurs superviseur */}
            <div className="hidden lg:flex items-center space-x-4 text-sm">
              <div className="text-center">
                <div className="font-semibold">12</div>
                <div className="text-blue-200">Enquêtes</div>
              </div>
              <div className="text-center">
                <div className="font-semibold">8</div>
                <div className="text-blue-200">Enquêteurs</div>
              </div>
            </div>

            {/* Profil utilisateur */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={toggleProfileMenu}
                className="flex items-center space-x-3 text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-white"
              >
                <div className="text-right hidden sm:block">
                  <p className="font-medium">{user.name}</p>
                  <p className="text-blue-200 text-xs">Superviseur</p>
                </div>
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center border-2 border-white">
                    <span className="text-sm font-medium">S</span>
                  </div>
                </div>
                <svg
                  className={`w-4 h-4 transition-transform ${
                    isProfileOpen ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Menu déroulant */}
              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200 text-gray-900">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-gray-500">Superviseur</p>
                  </div>
                  
                  <button className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-100 transition-colors">
                    👤 Mon profil superviseur
                  </button>

                  <button className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-100 transition-colors">
                    ⚙️ Paramètres
                  </button>

                  <div className="border-t border-gray-100">
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      🚪 Déconnexion
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default SupervisorTopBar;