import React, { createContext, useContext, useState, useEffect } from 'react';
import type { SchoolRecord, OrganizationActivity, NewSchoolInput } from './types';
import { INITIAL_MOCK_SCHOOLS, INITIAL_MOCK_ACTIVITIES } from './mockData';

interface SchoolContextType {
  schools: SchoolRecord[];
  activities: OrganizationActivity[];
  districts: string[];
  totalSchools: number;
  schoolsRequiringAttention: SchoolRecord[];
  openMaintenanceRequests: number;
  facilityStatusBreakdown: {
    functional: number;
    needs_repair: number;
    under_maintenance: number;
    non_functional: number;
    unknown: number;
  };
  addSchool: (input: NewSchoolInput) => SchoolRecord;
  getSchool: (id: string) => SchoolRecord | undefined;
  incrementSchoolFacilityCount: (schoolId: string) => void;
}

const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

const STORAGE_KEY = 'jalsetu_mock_schools';

export function SchoolProvider({ children }: { children: React.ReactNode }) {
  const [schools, setSchools] = useState<SchoolRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback
    }
    return INITIAL_MOCK_SCHOOLS;
  });

  const [activities, setActivities] = useState<OrganizationActivity[]>(INITIAL_MOCK_ACTIVITIES);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(schools));
    } catch {
      // Storage restriction fallback
    }
  }, [schools]);

  const districts = Array.from(new Set(schools.map((s) => s.district))).sort();

  const totalSchools = schools.length;

  const schoolsRequiringAttention = schools.filter(
    (s) => s.status === 'needs_repair' || s.status === 'non_functional'
  );

  const openMaintenanceRequests = schools.reduce(
    (acc, curr) => acc + (curr.openTicketsCount || 0),
    0
  );

  const facilityStatusBreakdown = schools.reduce(
    (acc, s) => {
      acc[s.status] = (acc[s.status] || 0) + 1;
      return acc;
    },
    {
      functional: 0,
      needs_repair: 0,
      under_maintenance: 0,
      non_functional: 0,
      unknown: 0,
    }
  );

  const addSchool = (input: NewSchoolInput): SchoolRecord => {
    const newSchool: SchoolRecord = {
      id: `sch-custom-${Date.now()}`,
      name: input.name.trim(),
      code: input.code.trim().toUpperCase(),
      organizationId: 'org-akshaya-01',
      district: input.district.trim(),
      address: input.address.trim(),
      contactPerson: input.contactPerson.trim(),
      contactEmail: input.contactEmail.trim(),
      studentCount: 300,
      facilityCount: input.facilityCount || 10,
      functionalFacilityCount: input.facilityCount || 10,
      status: 'functional',
      lastInspectionDate: new Date().toISOString().split('T')[0],
      openTicketsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setSchools((prev) => [newSchool, ...prev]);

    // Record activity
    const newActivity: OrganizationActivity = {
      id: `act-${Date.now()}`,
      schoolId: newSchool.id,
      schoolName: newSchool.name,
      type: 'registration',
      description: `New school registered: ${newSchool.name} (${newSchool.code}) in ${newSchool.district}.`,
      timestamp: 'Just now',
      status: 'functional',
    };
    setActivities((prev) => [newActivity, ...prev]);

    return newSchool;
  };

  const incrementSchoolFacilityCount = (schoolId: string) => {
    setSchools((prev) =>
      prev.map((s) =>
        s.id === schoolId
          ? { ...s, facilityCount: s.facilityCount + 1, updatedAt: new Date().toISOString() }
          : s
      )
    );
  };

  const getSchool = (id: string) => {
    return schools.find((s) => s.id === id);
  };

  return (
    <SchoolContext.Provider
      value={{
        schools,
        activities,
        districts,
        totalSchools,
        schoolsRequiringAttention,
        openMaintenanceRequests,
        facilityStatusBreakdown,
        addSchool,
        getSchool,
        incrementSchoolFacilityCount,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
}

export function useSchools() {
  const context = useContext(SchoolContext);
  if (!context) {
    throw new Error('useSchools must be used within a SchoolProvider');
  }
  return context;
}
