import React, { createContext, useContext, useState, useEffect } from 'react';
import type { UserRole } from '@/types';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleTitle: string;
  organizationName?: string;
  schoolName?: string;
  assignedLocation?: string;
  avatarInitials: string;
}

export const STANDARD_PROFILES: Record<UserRole, UserProfile> = {
  org_admin: {
    id: 'user-org-admin-1',
    name: 'Platform Administrator',
    email: 'admin@jalsetu.org',
    role: 'org_admin',
    roleTitle: 'State WASH Director / Lead Administrator',
    organizationName: 'WASH Monitoring Department',
    assignedLocation: 'Central Region',
    avatarInitials: 'PA',
  },
  school_admin: {
    id: 'user-school-admin-1',
    name: 'School Administrator',
    email: 'school.admin@jalsetu.org',
    role: 'school_admin',
    roleTitle: 'School Principal & Facilities Lead',
    organizationName: 'Education Directorate',
    schoolName: 'Partner School Campus',
    assignedLocation: 'School Operations Office',
    avatarInitials: 'SA',
  },
  inspector: {
    id: 'user-inspector-1',
    name: 'Field WASH Inspector',
    email: 'inspector@jalsetu.org',
    role: 'inspector',
    roleTitle: 'Field WASH Audit Officer',
    organizationName: 'District Education Office',
    schoolName: 'District Inspection Unit',
    assignedLocation: 'Field Audit Team',
    avatarInitials: 'FI',
  },
  maintenance: {
    id: 'user-maintenance-1',
    name: 'Maintenance Technician',
    email: 'maintenance@jalsetu.org',
    role: 'maintenance',
    roleTitle: 'WASH Infrastructure Technician',
    organizationName: 'District Maintenance Operations',
    assignedLocation: 'Technical Services Unit',
    avatarInitials: 'MT',
  },
};

export const DEMO_PERSONAS = STANDARD_PROFILES;

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole;
  isAuthenticated: boolean;
  loginAs: (role: UserRole) => void;
  loginWithCredentials: (email: string, role?: UserRole) => void;
  signup: (details: { name: string; email: string; role: UserRole; entityName: string }) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'jalsetu_current_user';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    // Default to org_admin demo profile
    return DEMO_PERSONAS.org_admin;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [user]);

  const loginAs = (targetRole: UserRole) => {
    const profile = DEMO_PERSONAS[targetRole];
    setUser(profile);
    setIsAuthenticated(true);
  };

  const loginWithCredentials = (email: string, targetRole: UserRole = 'org_admin') => {
    const base = DEMO_PERSONAS[targetRole];
    setUser({
      ...base,
      email,
      name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || base.name,
    });
    setIsAuthenticated(true);
  };

  const signup = ({ name, email, role: targetRole, entityName }: { name: string; email: string; role: UserRole; entityName: string }) => {
    const base = DEMO_PERSONAS[targetRole];
    const initials = name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'JS';

    setUser({
      ...base,
      id: `user-custom-${Date.now()}`,
      name,
      email,
      role: targetRole,
      organizationName: targetRole === 'org_admin' ? entityName : base.organizationName,
      schoolName: targetRole === 'school_admin' ? entityName : base.schoolName,
      avatarInitials: initials,
    });
    setIsAuthenticated(true);
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const switchRole = (newRole: UserRole) => {
    loginAs(newRole);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user.role,
        isAuthenticated,
        loginAs,
        loginWithCredentials,
        signup,
        logout,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
