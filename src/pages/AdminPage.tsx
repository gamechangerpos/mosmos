/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * MOS MOS SAFARIS — Executive Admin Portal Page
 * Exact architecture and layout mirroring Sinit Admin System.
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ToastProvider } from '../components/ui/Toast';
import { AdminLogin } from '../components/admin/AdminLogin';
import { AdminDashboard } from '../components/admin/AdminDashboard';

interface AdminPageProps {
  onNavigate: (path: string) => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigate }) => {
  const { user, isAdmin } = useAuth();
  
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem('mos_admin_auth') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (isAdmin || (user && user.email?.includes('admin'))) {
      setIsAuthenticated(true);
      try {
        localStorage.setItem('mos_admin_auth', 'true');
      } catch {}
    }
  }, [isAdmin, user]);

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#F1F5F9]">
        {!isAuthenticated ? (
          <div className="min-h-screen flex items-center justify-center p-4">
            <AdminLogin
              onSuccess={() => setIsAuthenticated(true)}
              onNavigateHome={() => onNavigate('/')}
            />
          </div>
        ) : (
          <AdminDashboard
            onNavigateHome={() => onNavigate('/')}
            onLogout={() => {
              try {
                localStorage.removeItem('mos_admin_auth');
              } catch {}
              setIsAuthenticated(false);
            }}
          />
        )}
      </div>
    </ToastProvider>
  );
};
