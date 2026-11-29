import type { BaseEntity, FacilityType, UserRole } from '@/types';
import type { PhotoAttachment } from '@/features/inspections/types';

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
