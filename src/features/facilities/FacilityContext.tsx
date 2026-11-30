import React, { createContext, useContext, useState, useEffect } from 'react';
import type { FacilityRecord, NewFacilityInput } from './types';
import type { FacilityStatus } from '@/types';
import { INITIAL_MOCK_FACILITIES } from './mockData';
import { useSchools } from '@/features/schools';
import { useAuth } from '@/features/auth';

interface FacilityContextType {
  facilities: FacilityRecord[];
  selectedSchoolId: string;
  setSelectedSchoolId: (id: string) => void;
  getFacilitiesBySchool: (schoolId: string) => FacilityRecord[];
  registerFacility: (input: NewFacilityInput) => { success: boolean; error?: string; facility?: FacilityRecord };
  updateFacilityInspection: (facilityId: string, status: FacilityStatus, inspectionDate: string) => void;
  isFacilityCodeUnique: (schoolId: string, code: string) => boolean;
}

const FacilityContext = createContext<FacilityContextType | undefined>(undefined);

const STORAGE_KEY = 'jalsetu_facilities';

export function FacilityProvider({ children }: { children: React.ReactNode }) {
  const { schools, incrementSchoolFacilityCount } = useSchools();
  const { user } = useAuth();

  const [facilities, setFacilities] = useState<FacilityRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('jalsetu_mock_facilities');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback
    }
    return INITIAL_MOCK_FACILITIES;
  });

  // Selected school id defaults to user's assigned school if school_admin, else first school
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(() => {
    if (user?.role === 'school_admin') {
      const matched = schools.find(
        (s) => s.name.toLowerCase() === (user.schoolName || '').toLowerCase()
      );
      if (matched) return matched.id;
    }
    return schools[0]?.id || '';
  });

  // Sync if role changes or user logs in as school_admin
  useEffect(() => {
    if (user?.role === 'school_admin') {
      const matched = schools.find(
        (s) => s.name.toLowerCase() === (user.schoolName || '').toLowerCase()
      );
      if (matched) {
        setSelectedSchoolId(matched.id);
      }
    }
  }, [user, schools]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(facilities));
    } catch {
      // Ignore storage restrictions
    }
  }, [facilities]);

  const getFacilitiesBySchool = (schoolId: string): FacilityRecord[] => {
    return facilities.filter((f) => f.schoolId === schoolId);
  };

  const isFacilityCodeUnique = (schoolId: string, code: string): boolean => {
    const trimmed = code.trim().toUpperCase();
    return !facilities.some(
      (f) => f.schoolId === schoolId && f.code.toUpperCase() === trimmed
    );
  };

  const registerFacility = (
    input: NewFacilityInput
  ): { success: boolean; error?: string; facility?: FacilityRecord } => {
    const trimmedCode = input.code.trim().toUpperCase();

    // Enforce uniqueness within the school
    if (!isFacilityCodeUnique(input.schoolId, trimmedCode)) {
      return {
        success: false,
        error: `Facility code "${trimmedCode}" is already in use at this school. Please use a unique identifier.`,
      };
    }

    // New facility strictly starts as 'unknown' (Uninspected)
    const newFacility: FacilityRecord = {
      id: `fac-custom-${Date.now()}`,
      schoolId: input.schoolId,
      name: input.name.trim(),
      code: trimmedCode,
      type: input.type,
      location: input.location.trim(),
      status: 'unknown', // Data Rule: Uninspected facility must have Unknown status
      lastInspectionDate: null,
      description: input.description?.trim() || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setFacilities((prev) => [newFacility, ...prev]);

    // Update school's facility count in SchoolContext
    incrementSchoolFacilityCount(input.schoolId);

    return {
      success: true,
      facility: newFacility,
    };
  };

  const updateFacilityInspection = (
    facilityId: string,
    status: FacilityStatus,
    inspectionDate: string
  ) => {
    setFacilities((prev) =>
      prev.map((f) =>
        f.id === facilityId
          ? {
              ...f,
              status,
              lastInspectionDate: inspectionDate,
              updatedAt: new Date().toISOString(),
            }
          : f
      )
    );
  };

  return (
    <FacilityContext.Provider
      value={{
        facilities,
        selectedSchoolId,
        setSelectedSchoolId,
        getFacilitiesBySchool,
        registerFacility,
        updateFacilityInspection,
        isFacilityCodeUnique,
      }}
    >
      {children}
    </FacilityContext.Provider>
  );
}

export function useFacilities() {
  const context = useContext(FacilityContext);
  if (!context) {
    throw new Error('useFacilities must be used within a FacilityProvider');
  }
  return context;
}
