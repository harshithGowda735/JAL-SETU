import type { BaseEntity, FacilityType, FacilityStatus, UserRole } from '@/types';
import type { PhotoAttachment, FindingSeverity } from '@/features/inspections/types';

export type MaintenancePriority = 'critical' | 'high' | 'medium' | 'low';

export type MaintenanceStatus =
  | 'open'
  | 'assigned'
  | 'acknowledged'
  | 'in_progress'
  | 'completed'
  | 'verified'
  | 'resolved';

export interface MaintenanceStaffMember {
  id: string;
  name: string;
  roleTitle: string;
  contactNumber: string;
  email: string;
  assignedZone: string;
  specialization: string;
  activeRequestsCount: number;
}

export interface WorkUpdate {
  id: string;
  timestamp: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  statusTransition?: MaintenanceStatus;
  notes: string;
  photos?: PhotoAttachment[];
}

export interface CompletionDetails {
  completedAt: string;
  completedBy: string;
  completionNotes: string;
  photos: PhotoAttachment[];
}

export interface VerificationDetails {
  verifiedAt: string;
  verifiedBy: string;
  verifiedRole: UserRole;
  verificationNotes: string;
  approved: boolean;
}

export interface RejectionEvent {
  id: string;
  rejectedAt: string;
  rejectedBy: string;
  rejectedRole: UserRole;
  reason: string;
}

export interface MaintenanceRequest extends BaseEntity {
  findingId?: string;
  inspectionId?: string;
  schoolId: string;
  schoolName: string;
  facilityId: string;
  facilityName: string;
  facilityCode: string;
  facilityType: FacilityType;
  title: string;
  description: string;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  assignedStaffId?: string;
  assignedStaffName?: string;
  assignedAt?: string;
  createdBy: {
    id: string;
    name: string;
    role: UserRole;
  };
  dueDate?: string;
  workUpdates: WorkUpdate[];
  completionDetails?: CompletionDetails;
  verificationDetails?: VerificationDetails;
  rejectionHistory?: RejectionEvent[];
  reworkCount?: number;
  lastRejectionReason?: string;
  duplicateReason?: string;
}

export interface NewMaintenanceRequestInput {
  findingId?: string;
  inspectionId?: string;
  schoolId: string;
  facilityId: string;
  title: string;
  description: string;
  priority: MaintenancePriority;
  assignedStaffId?: string;
  dueDate?: string;
  duplicateReason?: string;
}

export interface RepeatFailurePattern {
  id: string;
  facilityId: string;
  facilityName: string;
  facilityCode: string;
  facilityType: FacilityType;
  schoolId: string;
  schoolName: string;
  questionId: string;
  questionText: string;
  severity: FindingSeverity;
  occurrenceCount: number;
  datesReported: string[];
  currentMaintenanceStatus: MaintenanceStatus | 'no_active_request';
  activeRequestId?: string;
}

export interface FacilityRecoveryAssessment {
  facilityId: string;
  calculatedStatus: FacilityStatus;
  reason: string;
  hasUnresolvedCritical: boolean;
  unresolvedCriticalCount: number;
  unresolvedNonCriticalCount: number;
  activeMaintenanceCount: number;
  isUninspected: boolean;
}
