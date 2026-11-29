import React, { createContext, useContext, useState, useEffect } from 'react';
import type {
  MaintenanceRequest,
  MaintenanceStaffMember,
  NewMaintenanceRequestInput,
  MaintenanceStatus,
} from './types';
import type { PhotoAttachment } from '@/features/inspections/types';
import { AVAILABLE_MAINTENANCE_STAFF, INITIAL_MOCK_MAINTENANCE_REQUESTS } from './mockData';
import { canTransitionStatus, isActiveMaintenanceStatus } from './statusLifecycle';
import { useAuth } from '@/features/auth';
import { useSchools } from '@/features/schools';
import { useFacilities } from '@/features/facilities';
import { useInspections } from '@/features/inspections';

interface MaintenanceContextType {
  requests: MaintenanceRequest[];
  staffMembers: MaintenanceStaffMember[];
  createRequest: (input: NewMaintenanceRequestInput) => {
    success: boolean;
    error?: string;
    request?: MaintenanceRequest;
  };
  assignRequest: (
    requestId: string,
    staffId: string,
    notes?: string
  ) => { success: boolean; error?: string };
  transitionRequestStatus: (
    requestId: string,
    targetStatus: MaintenanceStatus,
    notes: string,
    photos?: PhotoAttachment[]
  ) => { success: boolean; error?: string };
  addWorkUpdate: (
    requestId: string,
    notes: string,
    photos?: PhotoAttachment[]
  ) => { success: boolean; error?: string };
  getRequestById: (id: string) => MaintenanceRequest | undefined;
  getRequestsByFinding: (findingId: string) => MaintenanceRequest[];
  getRequestsBySchool: (schoolId: string) => MaintenanceRequest[];
  getRequestsByStaff: (staffId: string) => MaintenanceRequest[];
}

const MaintenanceContext = createContext<MaintenanceContextType | undefined>(undefined);

const STORAGE_KEY = 'jalsetu_mock_maintenance_requests';

export function MaintenanceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { schools } = useSchools();
  const { facilities, updateFacilityInspection } = useFacilities();
  const { updateFindingFollowUpStatus } = useInspections();

  const [requests, setRequests] = useState<MaintenanceRequest[]>(() => {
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
    return INITIAL_MOCK_MAINTENANCE_REQUESTS;
  });

  const staffMembers = AVAILABLE_MAINTENANCE_STAFF;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    } catch {
      // Ignore
    }
  }, [requests]);

  const getRequestById = (id: string): MaintenanceRequest | undefined => {
    return requests.find((r) => r.id === id);
  };

  const getRequestsByFinding = (findingId: string): MaintenanceRequest[] => {
    return requests.filter((r) => r.findingId === findingId);
  };

  const getRequestsBySchool = (schoolId: string): MaintenanceRequest[] => {
    return requests.filter((r) => r.schoolId === schoolId);
  };

  const getRequestsByStaff = (staffId: string): MaintenanceRequest[] => {
    return requests.filter((r) => r.assignedStaffId === staffId);
  };

  const createRequest = (
    input: NewMaintenanceRequestInput
  ): { success: boolean; error?: string; request?: MaintenanceRequest } => {
    if (!user) {
      return { success: false, error: 'User must be signed in to create maintenance requests.' };
    }

    if (user.role === 'maintenance') {
      return {
        success: false,
        error: 'Maintenance technicians cannot commission their own work orders. Please report to School Administration.',
      };
    }

    // Required field validation
    if (!input.title.trim()) {
      return { success: false, error: 'Request title is required.' };
    }
    if (!input.description.trim()) {
      return { success: false, error: 'Problem description is required.' };
    }
    if (!input.schoolId) {
      return { success: false, error: 'Target school campus must be selected.' };
    }
    if (!input.facilityId) {
      return { success: false, error: 'Target facility asset must be selected.' };
    }

    // Duplicate check for finding-derived requests
    if (input.findingId) {
      const existingActive = requests.find(
        (r) => r.findingId === input.findingId && isActiveMaintenanceStatus(r.status)
      );
      if (existingActive && !input.duplicateReason?.trim()) {
        return {
          success: false,
          error: `An active maintenance request (${existingActive.id} - ${existingActive.title}) is already open for this finding. Please provide a documented duplicate reason if a second separate request is required.`,
        };
      }
    }

    const school = schools.find((s) => s.id === input.schoolId);
    const facility = facilities.find((f) => f.id === input.facilityId);

    if (!school || !facility) {
      return { success: false, error: 'Selected school or facility was not found.' };
    }

    const assignedStaff = input.assignedStaffId
      ? staffMembers.find((m) => m.id === input.assignedStaffId)
      : undefined;

    const now = new Date();
    const nowIso = now.toISOString();
    const dateFormatted = `${nowIso.split('T')[0]} ${now.toTimeString().slice(0, 5)}`;
    const requestId = `maint-req-${Date.now().toString().slice(-4)}`;

    const initialStatus: MaintenanceStatus = assignedStaff ? 'assigned' : 'open';

    const newRequest: MaintenanceRequest = {
      id: requestId,
      findingId: input.findingId,
      inspectionId: input.inspectionId,
      schoolId: input.schoolId,
      schoolName: school.name,
      facilityId: input.facilityId,
      facilityName: facility.name,
      facilityCode: facility.code,
      facilityType: facility.type,
      title: input.title.trim(),
      description: input.description.trim(),
      priority: input.priority,
      status: initialStatus,
      assignedStaffId: assignedStaff?.id,
      assignedStaffName: assignedStaff?.name,
      assignedAt: assignedStaff ? dateFormatted : undefined,
      dueDate: input.dueDate,
      duplicateReason: input.duplicateReason?.trim(),
      createdBy: {
        id: user.id,
        name: user.name,
        role: user.role,
      },
      workUpdates: [
        {
          id: `wu-${Date.now()}-init`,
          timestamp: dateFormatted,
          authorId: user.id,
          authorName: user.name,
          authorRole: user.role,
          statusTransition: initialStatus,
          notes: assignedStaff
            ? `Maintenance work order created and dispatched to ${assignedStaff.name} (${assignedStaff.roleTitle}).`
            : 'Maintenance request registered. Awaiting technician assignment.',
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    // Save request
    setRequests((prev) => [newRequest, ...prev]);

    // If created from finding, update finding status to under_review
    if (input.findingId) {
      updateFindingFollowUpStatus(input.findingId, 'under_review');
    }

    return {
      success: true,
      request: newRequest,
    };
  };

  const assignRequest = (
    requestId: string,
    staffId: string,
    notes?: string
  ): { success: boolean; error?: string } => {
    if (!user) {
      return { success: false, error: 'Authentication required.' };
    }

    if (user.role === 'maintenance' || user.role === 'inspector') {
      return {
        success: false,
        error: 'Only School Administrators or Organization Administrators can assign maintenance staff.',
      };
    }

    const targetRequest = requests.find((r) => r.id === requestId);
    if (!targetRequest) {
      return { success: false, error: 'Maintenance request not found.' };
    }

    const staff = staffMembers.find((m) => m.id === staffId);
    if (!staff) {
      return { success: false, error: 'Selected technician not found in staff registry.' };
    }

    const now = new Date();
    const dateFormatted = `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`;

    const assignmentUpdate = {
      id: `wu-${Date.now()}-assign`,
      timestamp: dateFormatted,
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role,
      statusTransition: 'assigned' as MaintenanceStatus,
      notes: notes?.trim()
        ? `Assigned to ${staff.name}: ${notes.trim()}`
        : `Dispatched to technician ${staff.name} (${staff.specialization}).`,
    };

    setRequests((prev) =>
      prev.map((r) => {
        if (r.id === requestId) {
          return {
            ...r,
            assignedStaffId: staff.id,
            assignedStaffName: staff.name,
            assignedAt: dateFormatted,
            status: 'assigned',
            updatedAt: now.toISOString(),
            workUpdates: [...r.workUpdates, assignmentUpdate],
          };
        }
        return r;
      })
    );

    return { success: true };
  };

  const transitionRequestStatus = (
    requestId: string,
    targetStatus: MaintenanceStatus,
    notes: string,
    photos?: PhotoAttachment[]
  ): { success: boolean; error?: string } => {
    if (!user) {
      return { success: false, error: 'Authentication required.' };
    }

    const targetRequest = requests.find((r) => r.id === requestId);
    if (!targetRequest) {
      return { success: false, error: 'Maintenance request not found.' };
    }

    // Role-based transition validation
    const check = canTransitionStatus(targetRequest.status, targetStatus, user.role);
    if (!check.allowed) {
      return { success: false, error: check.reason || 'Status transition not permitted.' };
    }

    const now = new Date();
    const dateFormatted = `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`;

    const updateEntry = {
      id: `wu-${Date.now()}-tr`,
      timestamp: dateFormatted,
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role,
      statusTransition: targetStatus,
      notes: notes.trim() || `Status updated to ${targetStatus}.`,
      photos: photos && photos.length > 0 ? photos : undefined,
    };

    setRequests((prev) =>
      prev.map((r) => {
        if (r.id === requestId) {
          const updated: MaintenanceRequest = {
            ...r,
            status: targetStatus,
            updatedAt: now.toISOString(),
            workUpdates: [...r.workUpdates, updateEntry],
          };

          // Record completion details if completed
          if (targetStatus === 'completed') {
            updated.completionDetails = {
              completedAt: dateFormatted,
              completedBy: `${user.name} (${user.roleTitle})`,
              completionNotes: notes.trim(),
              photos: photos || [],
            };
          }

          // Record verification details if verified
          if (targetStatus === 'verified') {
            updated.verificationDetails = {
              verifiedAt: dateFormatted,
              verifiedBy: `${user.name} (${user.roleTitle})`,
              verifiedRole: user.role,
              verificationNotes: notes.trim(),
              approved: true,
            };
          }

          return updated;
        }
        return r;
      })
    );

    // If resolving, synchronize with finding and facility status!
    if (targetStatus === 'resolved') {
      if (targetRequest.findingId) {
        updateFindingFollowUpStatus(targetRequest.findingId, 'resolved');
      }
      // Set facility to functional upon verified repair resolution
      updateFacilityInspection(
        targetRequest.facilityId,
        'functional',
        now.toISOString().split('T')[0]
      );
    }

    return { success: true };
  };

  const addWorkUpdate = (
    requestId: string,
    notes: string,
    photos?: PhotoAttachment[]
  ): { success: boolean; error?: string } => {
    if (!user) {
      return { success: false, error: 'Authentication required.' };
    }
    if (!notes.trim() && (!photos || photos.length === 0)) {
      return { success: false, error: 'Update note or photo attachment is required.' };
    }

    const now = new Date();
    const dateFormatted = `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`;

    const updateEntry = {
      id: `wu-${Date.now()}-note`,
      timestamp: dateFormatted,
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role,
      notes: notes.trim(),
      photos: photos && photos.length > 0 ? photos : undefined,
    };

    setRequests((prev) =>
      prev.map((r) => {
        if (r.id === requestId) {
          return {
            ...r,
            updatedAt: now.toISOString(),
            workUpdates: [...r.workUpdates, updateEntry],
          };
        }
        return r;
      })
    );

    return { success: true };
  };

  return (
    <MaintenanceContext.Provider
      value={{
        requests,
        staffMembers,
        createRequest,
        assignRequest,
        transitionRequestStatus,
        addWorkUpdate,
        getRequestById,
        getRequestsByFinding,
        getRequestsBySchool,
        getRequestsByStaff,
      }}
    >
      {children}
    </MaintenanceContext.Provider>
  );
}

export function useMaintenance() {
  const context = useContext(MaintenanceContext);
  if (!context) {
    throw new Error('useMaintenance must be used within a MaintenanceProvider');
  }
  return context;
}
