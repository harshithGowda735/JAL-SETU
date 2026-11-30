import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import type {
  MaintenanceRequest,
  MaintenanceStaffMember,
  NewMaintenanceRequestInput,
  MaintenanceStatus,
  RepeatFailurePattern,
  FacilityRecoveryAssessment,
  RejectionEvent,
} from './types';
import type { PhotoAttachment, FollowUpStatus } from '@/features/inspections/types';
import { AVAILABLE_MAINTENANCE_STAFF, INITIAL_MOCK_MAINTENANCE_REQUESTS } from './mockData';
import { canTransitionStatus, isActiveMaintenanceStatus } from './statusLifecycle';
import { calculateFacilityRecoveryStatus } from './facilityRecovery';
import { detectRepeatFailures } from './repeatFailures';
import { useAuth } from '@/features/auth';
import { useSchools } from '@/features/schools';
import { useFacilities } from '@/features/facilities';
import { useInspections } from '@/features/inspections';

interface MaintenanceContextType {
  requests: MaintenanceRequest[];
  staffMembers: MaintenanceStaffMember[];
  repeatFailurePatterns: RepeatFailurePattern[];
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
  verifyRepair: (
    requestId: string,
    approved: boolean,
    notes: string
  ) => { success: boolean; error?: string };
  resolveRequest: (
    requestId: string,
    notes?: string
  ) => { success: boolean; error?: string; assessment?: FacilityRecoveryAssessment };
  addWorkUpdate: (
    requestId: string,
    notes: string,
    photos?: PhotoAttachment[]
  ) => { success: boolean; error?: string };
  recalculateFacilityStatus: (facilityId: string) => FacilityRecoveryAssessment | null;
  getRequestById: (id: string) => MaintenanceRequest | undefined;
  getRequestsByFinding: (findingId: string) => MaintenanceRequest[];
  getRequestsBySchool: (schoolId: string) => MaintenanceRequest[];
  getRequestsByStaff: (staffId: string) => MaintenanceRequest[];
  getRepeatFailuresByFacility: (facilityId: string) => RepeatFailurePattern[];
}

const MaintenanceContext = createContext<MaintenanceContextType | undefined>(undefined);

const STORAGE_KEY = 'jalsetu_maintenance_requests';

export function MaintenanceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { schools } = useSchools();
  const { facilities, updateFacilityInspection } = useFacilities();
  const { findings, updateFindingFollowUpStatus } = useInspections();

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

  // Derived historical repeat failure patterns
  const repeatFailurePatterns = useMemo(() => {
    return detectRepeatFailures(findings, requests);
  }, [findings, requests]);

  const getRepeatFailuresByFacility = (facilityId: string): RepeatFailurePattern[] => {
    return repeatFailurePatterns.filter((p) => p.facilityId === facilityId);
  };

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

  /**
   * Evaluates the facility status across all findings and maintenance records,
   * then safely updates FacilityContext without blind overrides.
   */
  const evaluateAndSyncFacilityStatus = (
    facilityId: string,
    updatedRequestsList: MaintenanceRequest[],
    overrideFinding?: { findingId: string; status: FollowUpStatus }
  ): FacilityRecoveryAssessment | null => {
    const facility = facilities.find((f) => f.id === facilityId);
    if (!facility) return null;

    const currentFindings = findings.map((f) => {
      if (overrideFinding && f.id === overrideFinding.findingId) {
        return { ...f, followUpStatus: overrideFinding.status };
      }
      return f;
    });

    const assessment = calculateFacilityRecoveryStatus(facility, currentFindings, updatedRequestsList);

    const todayStr = new Date().toISOString().split('T')[0];
    updateFacilityInspection(
      facilityId,
      assessment.calculatedStatus,
      facility.lastInspectionDate || todayStr
    );

    return assessment;
  };

  const recalculateFacilityStatus = (facilityId: string): FacilityRecoveryAssessment | null => {
    return evaluateAndSyncFacilityStatus(facilityId, requests);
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
    } else {
      // Duplicate check for manual requests (same facility with identical active issue title)
      const existingActiveManual = requests.find(
        (r) =>
          r.facilityId === input.facilityId &&
          r.title.toLowerCase().trim() === input.title.toLowerCase().trim() &&
          isActiveMaintenanceStatus(r.status)
      );
      if (existingActiveManual && !input.duplicateReason?.trim()) {
        return {
          success: false,
          error: `An active maintenance request (${existingActiveManual.id} - "${existingActiveManual.title}") is already active for this facility. Please provide a documented duplicate reason if a separate work order is required.`,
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

    const nextRequests = [newRequest, ...requests];
    setRequests(nextRequests);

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

    // Delegate to verifyRepair or resolveRequest for strict audit validation
    if (targetStatus === 'verified') {
      return verifyRepair(requestId, true, notes);
    }
    if (targetStatus === 'resolved') {
      return resolveRequest(requestId, notes);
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

    const updatedRequests = requests.map((r) => {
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

        return updated;
      }
      return r;
    });

    setRequests(updatedRequests);
    return { success: true };
  };

  /**
   * Administrator repair verification workflow (Approve or Reject for Rework).
   * Technicians and inspectors are strictly blocked from self-verifying.
   */
  const verifyRepair = (
    requestId: string,
    approved: boolean,
    notes: string
  ): { success: boolean; error?: string } => {
    if (!user) {
      return { success: false, error: 'Authentication required.' };
    }

    // Strict role check at action level
    if (user.role === 'maintenance' || user.role === 'inspector') {
      return {
        success: false,
        error:
          'Audit Compliance Guard: Maintenance technicians and inspectors cannot verify repair work. Authorized school or organization administrators must verify completion evidence.',
      };
    }

    const targetRequest = requests.find((r) => r.id === requestId);
    if (!targetRequest) {
      return { success: false, error: 'Maintenance request not found.' };
    }

    if (targetRequest.status !== 'completed') {
      return {
        success: false,
        error: 'Only completed repairs with submitted evidence can undergo verification review.',
      };
    }

    if (!notes.trim()) {
      return {
        success: false,
        error: approved
          ? 'Please enter verification observations confirming physical compliance.'
          : 'Please enter a clear rework reason explaining what remains defective.',
      };
    }

    const now = new Date();
    const dateFormatted = `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`;

    if (approved) {
      // ─── APPROVE: Transition to 'verified' ───
      const updateEntry = {
        id: `wu-${Date.now()}-ver-app`,
        timestamp: dateFormatted,
        authorId: user.id,
        authorName: user.name,
        authorRole: user.role,
        statusTransition: 'verified' as MaintenanceStatus,
        notes: `Verification Approved by ${user.name} (${user.roleTitle}): ${notes.trim()}`,
      };

      setRequests((prev) =>
        prev.map((r) => {
          if (r.id === requestId) {
            return {
              ...r,
              status: 'verified',
              updatedAt: now.toISOString(),
              verificationDetails: {
                verifiedAt: dateFormatted,
                verifiedBy: `${user.name} (${user.roleTitle})`,
                verifiedRole: user.role,
                verificationNotes: notes.trim(),
                approved: true,
              },
              workUpdates: [...r.workUpdates, updateEntry],
            };
          }
          return r;
        })
      );

      return { success: true };
    } else {
      // ─── REJECT: Send back for Rework -> 'in_progress' ───
      const rejectionEvent: RejectionEvent = {
        id: `rej-${Date.now()}`,
        rejectedAt: dateFormatted,
        rejectedBy: `${user.name} (${user.roleTitle})`,
        rejectedRole: user.role,
        reason: notes.trim(),
      };

      const updateEntry = {
        id: `wu-${Date.now()}-ver-rej`,
        timestamp: dateFormatted,
        authorId: user.id,
        authorName: user.name,
        authorRole: user.role,
        statusTransition: 'in_progress' as MaintenanceStatus,
        notes: `Rework Required (Rejected by ${user.name}): ${notes.trim()}`,
      };

      setRequests((prev) =>
        prev.map((r) => {
          if (r.id === requestId) {
            const history = r.rejectionHistory || [];
            return {
              ...r,
              status: 'in_progress',
              updatedAt: now.toISOString(),
              reworkCount: (r.reworkCount || 0) + 1,
              lastRejectionReason: notes.trim(),
              rejectionHistory: [...history, rejectionEvent],
              workUpdates: [...r.workUpdates, updateEntry],
            };
          }
          return r;
        })
      );

      return { success: true };
    }
  };

  /**
   * Final resolution of a verified work order.
   * Updates only the linked finding, and recalculates facility status across all remaining active issues.
   */
  const resolveRequest = (
    requestId: string,
    notes?: string
  ): { success: boolean; error?: string; assessment?: FacilityRecoveryAssessment } => {
    if (!user) {
      return { success: false, error: 'Authentication required.' };
    }

    if (user.role === 'maintenance' || user.role === 'inspector') {
      return {
        success: false,
        error: 'Only administrators can close and resolve verified maintenance work orders.',
      };
    }

    const targetRequest = requests.find((r) => r.id === requestId);
    if (!targetRequest) {
      return { success: false, error: 'Maintenance request not found.' };
    }

    if (targetRequest.status !== 'verified') {
      return {
        success: false,
        error: 'Only verified work orders can be resolved and closed. Please verify evidence first.',
      };
    }

    const now = new Date();
    const dateFormatted = `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`;

    const updateEntry = {
      id: `wu-${Date.now()}-res`,
      timestamp: dateFormatted,
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role,
      statusTransition: 'resolved' as MaintenanceStatus,
      notes: notes?.trim()
        ? `Work order resolved and closed: ${notes.trim()}`
        : `Work order resolved and closed by ${user.name} (${user.roleTitle}).`,
    };

    const updatedRequests = requests.map((r) => {
      if (r.id === requestId) {
        return {
          ...r,
          status: 'resolved' as MaintenanceStatus,
          updatedAt: now.toISOString(),
          workUpdates: [...r.workUpdates, updateEntry],
        };
      }
      return r;
    });

    setRequests(updatedRequests);

    // 1. Only mark the finding linked to this specific request as resolved
    if (targetRequest.findingId) {
      updateFindingFollowUpStatus(targetRequest.findingId, 'resolved');
    }

    // 2. Centralized Facility Recovery: Calculate actual facility status without blind override!
    const assessment = evaluateAndSyncFacilityStatus(
      targetRequest.facilityId,
      updatedRequests,
      targetRequest.findingId ? { findingId: targetRequest.findingId, status: 'resolved' } : undefined
    );

    return {
      success: true,
      assessment: assessment || undefined,
    };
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
        repeatFailurePatterns,
        createRequest,
        assignRequest,
        transitionRequestStatus,
        verifyRepair,
        resolveRequest,
        addWorkUpdate,
        recalculateFacilityStatus,
        getRequestById,
        getRequestsByFinding,
        getRequestsBySchool,
        getRequestsByStaff,
        getRepeatFailuresByFacility,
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
