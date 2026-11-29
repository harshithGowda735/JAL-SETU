import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import type { InspectionRecord, NewInspectionInput, InspectionFinding, FollowUpStatus } from './types';
import { INITIAL_MOCK_INSPECTIONS } from './mockData';
import { evaluateChecklistOutcome, extractFindingsFromInspection } from './checklists';
import { useSchools } from '@/features/schools';
import { useFacilities } from '@/features/facilities';

interface InspectionContextType {
  inspections: InspectionRecord[];
  findings: InspectionFinding[];
  submitInspection: (input: NewInspectionInput) => {
    success: boolean;
    error?: string;
    record?: InspectionRecord;
  };
  updateFindingFollowUpStatus: (findingId: string, status: FollowUpStatus) => void;
  getInspectionsByFacility: (facilityId: string) => InspectionRecord[];
  getInspectionsBySchool: (schoolId: string) => InspectionRecord[];
  getInspectionsByInspector: (inspectorId: string) => InspectionRecord[];
  getFindingsBySchool: (schoolId: string) => InspectionFinding[];
  getFindingsByFacility: (facilityId: string) => InspectionFinding[];
  getFindingById: (findingId: string) => InspectionFinding | undefined;
}

const InspectionContext = createContext<InspectionContextType | undefined>(undefined);

const INSPECTIONS_STORAGE_KEY = 'jalsetu_mock_inspections';
const FINDING_STATUS_STORAGE_KEY = 'jalsetu_mock_finding_statuses';

export function InspectionProvider({ children }: { children: React.ReactNode }) {
  const { schools } = useSchools();
  const { facilities, updateFacilityInspection } = useFacilities();

  // 1. Persistent Inspections list
  const [inspections, setInspections] = useState<InspectionRecord[]>(() => {
    try {
      const saved = localStorage.getItem(INSPECTIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback
    }
    return INITIAL_MOCK_INSPECTIONS;
  });

  // 2. Persistent Finding follow-up status overrides
  const [findingStatuses, setFindingStatuses] = useState<Record<string, FollowUpStatus>>(() => {
    try {
      const saved = localStorage.getItem(FINDING_STATUS_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    // Initial mock finding statuses: set some to acknowledge / under_review for realistic variety
    return {
      'find-insp-002-hw_water_available': 'acknowledged',
      'find-insp-002-hw_station_functional': 'under_review',
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(INSPECTIONS_STORAGE_KEY, JSON.stringify(inspections));
    } catch {
      // Ignore
    }
  }, [inspections]);

  useEffect(() => {
    try {
      localStorage.setItem(FINDING_STATUS_STORAGE_KEY, JSON.stringify(findingStatuses));
    } catch {
      // Ignore
    }
  }, [findingStatuses]);

  // Derived structured findings (deterministic IDs, no duplicates)
  const findings = useMemo<InspectionFinding[]>(() => {
    const list: InspectionFinding[] = [];
    for (const inspection of inspections) {
      const inspectionFindings = extractFindingsFromInspection(inspection, findingStatuses);
      list.push(...inspectionFindings);
    }
    // Sort findings newest reported first
    return list.sort((a, b) => new Date(b.dateReported).getTime() - new Date(a.dateReported).getTime());
  }, [inspections, findingStatuses]);

  const updateFindingFollowUpStatus = (findingId: string, status: FollowUpStatus) => {
    setFindingStatuses((prev) => ({
      ...prev,
      [findingId]: status,
    }));
  };

  const getInspectionsByFacility = (facilityId: string): InspectionRecord[] => {
    return inspections
      .filter((i) => i.facilityId === facilityId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  const getInspectionsBySchool = (schoolId: string): InspectionRecord[] => {
    return inspections
      .filter((i) => i.schoolId === schoolId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  const getInspectionsByInspector = (inspectorId: string): InspectionRecord[] => {
    return inspections
      .filter((i) => i.inspectorId === inspectorId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  const getFindingsBySchool = (schoolId: string): InspectionFinding[] => {
    return findings.filter((f) => f.schoolId === schoolId);
  };

  const getFindingsByFacility = (facilityId: string): InspectionFinding[] => {
    return findings.filter((f) => f.facilityId === facilityId);
  };

  const getFindingById = (findingId: string): InspectionFinding | undefined => {
    return findings.find((f) => f.id === findingId);
  };

  const submitInspection = (
    input: NewInspectionInput
  ): { success: boolean; error?: string; record?: InspectionRecord } => {
    const facility = facilities.find((f) => f.id === input.facilityId);
    if (!facility) {
      return { success: false, error: 'Target facility not found in registered inventory.' };
    }

    const school = schools.find((s) => s.id === input.schoolId);
    const schoolName = school?.name || 'School Campus';

    // Evaluate checklist outcome
    const { outcome, reason } = evaluateChecklistOutcome(facility.type, input.responses);

    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().slice(0, 5);

    const newRecord: InspectionRecord = {
      id: `insp-${Date.now()}`,
      schoolId: input.schoolId,
      schoolName,
      facilityId: input.facilityId,
      facilityName: facility.name,
      facilityCode: facility.code,
      facilityType: facility.type,
      inspectorId: input.inspectorId,
      inspectorName: input.inspectorName,
      inspectorRole: input.inspectorRole,
      inspectionDate: dateStr,
      inspectionTime: timeStr,
      responses: input.responses,
      observations: input.observations?.trim() || undefined,
      photos: input.photos || [],
      outcomeStatus: outcome,
      statusReason: reason,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    // Save inspection (prepend to preserve chronological order)
    setInspections((prev) => [newRecord, ...prev]);

    // Update facility status and inspection date in FacilityContext
    updateFacilityInspection(input.facilityId, outcome, dateStr);

    return {
      success: true,
      record: newRecord,
    };
  };

  return (
    <InspectionContext.Provider
      value={{
        inspections,
        findings,
        submitInspection,
        updateFindingFollowUpStatus,
        getInspectionsByFacility,
        getInspectionsBySchool,
        getInspectionsByInspector,
        getFindingsBySchool,
        getFindingsByFacility,
        getFindingById,
      }}
    >
      {children}
    </InspectionContext.Provider>
  );
}

export function useInspections() {
  const context = useContext(InspectionContext);
  if (!context) {
    throw new Error('useInspections must be used within an InspectionProvider');
  }
  return context;
}
