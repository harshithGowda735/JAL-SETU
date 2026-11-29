import type { BaseEntity, FacilityType, FacilityStatus, UserRole } from '@/types';

export type ChecklistResponse = 'yes' | 'no' | 'na' | 'unknown';

export type FindingSeverity = 'critical' | 'high' | 'medium' | 'low';

export type FollowUpStatus = 'open' | 'under_review' | 'acknowledged' | 'resolved';

export interface ChecklistQuestion {
  id: string;
  text: string;
  guidance?: string;
  isCritical: boolean;
  severity: FindingSeverity;
  /** Response that indicates a problem/failure */
  failingResponse: 'yes' | 'no';
  allowNA: boolean;
}

export interface PhotoAttachment {
  id: string;
  name: string;
  url: string;
  timestamp: string;
}

export interface InspectionRecord extends BaseEntity {
  schoolId: string;
  schoolName: string;
  facilityId: string;
  facilityName: string;
  facilityCode: string;
  facilityType: FacilityType;
  inspectorId: string;
  inspectorName: string;
  inspectorRole: UserRole;
  inspectionDate: string;
  inspectionTime: string;
  responses: Record<string, ChecklistResponse>;
  observations?: string;
  photos: PhotoAttachment[];
  outcomeStatus: FacilityStatus;
  statusReason: string;
}

export interface NewInspectionInput {
  schoolId: string;
  facilityId: string;
  inspectorId: string;
  inspectorName: string;
  inspectorRole: UserRole;
  responses: Record<string, ChecklistResponse>;
  observations?: string;
  photos?: PhotoAttachment[];
}

export interface InspectionFinding {
  id: string;
  inspectionId: string;
  schoolId: string;
  schoolName: string;
  facilityId: string;
  facilityName: string;
  facilityCode: string;
  facilityType: FacilityType;
  questionId: string;
  questionText: string;
  description: string;
  severity: FindingSeverity;
  dateReported: string;
  followUpStatus: FollowUpStatus;
  inspectorName: string;
  inspectorRole: UserRole;
  observations?: string;
  photos: PhotoAttachment[];
}
