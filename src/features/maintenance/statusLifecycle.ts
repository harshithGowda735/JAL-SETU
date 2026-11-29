import type { UserRole } from '@/types';
import type { MaintenanceStatus } from './types';

export const STATUS_ORDER: MaintenanceStatus[] = [
  'open',
  'assigned',
  'acknowledged',
  'in_progress',
  'completed',
  'verified',
  'resolved',
];

export const STATUS_LABELS: Record<MaintenanceStatus, string> = {
  open: 'Open',
  assigned: 'Assigned',
  acknowledged: 'Acknowledged',
  in_progress: 'In Progress',
  completed: 'Completed',
  verified: 'Verified',
  resolved: 'Resolved',
};

export const STATUS_DESCRIPTIONS: Record<MaintenanceStatus, string> = {
  open: 'Work request created and awaiting technician dispatch.',
  assigned: 'Dispatched to technician; awaiting technician review & acknowledgement.',
  acknowledged: 'Technician has reviewed issue and scheduled on-site attendance.',
  in_progress: 'Active on-site repair, parts replacement or cleaning underway.',
  completed: 'Repair finished by technician; photographic evidence submitted for audit.',
  verified: 'Administrator has verified repairs against facility quality standards.',
  resolved: 'Work order closed; facility operational status updated.',
};

/**
 * Checks whether a given status is an active (unresolved) maintenance request.
 */
export function isActiveMaintenanceStatus(status: MaintenanceStatus): boolean {
  return status !== 'resolved';
}

/**
 * Validates whether a specific role can transition a maintenance request from
 * currentStatus to targetStatus. Enforces separation of duties and historical integrity.
 */
export function canTransitionStatus(
  currentStatus: MaintenanceStatus,
  targetStatus: MaintenanceStatus,
  userRole: UserRole
): { allowed: boolean; reason?: string } {
  // Same status is not a transition
  if (currentStatus === targetStatus) {
    return { allowed: false, reason: 'Request is already in this status.' };
  }

  // Verification & Resolution guard: strictly Org Admin or School Admin
  if (targetStatus === 'verified' || targetStatus === 'resolved') {
    if (userRole === 'maintenance' || userRole === 'inspector') {
      return {
        allowed: false,
        reason:
          'Maintenance technicians and inspectors cannot verify or close their own repair work. An authorized School or Organization Administrator must review evidence and sign off.',
      };
    }
  }

  // Re-assignment: Org Admin and School Admin can reassign at any point before resolution
  if (targetStatus === 'assigned') {
    if (userRole === 'maintenance' || userRole === 'inspector') {
      return {
        allowed: false,
        reason: 'Only administrators have authority to assign or reassign maintenance staff.',
      };
    }
    if (currentStatus === 'resolved') {
      return { allowed: false, reason: 'Cannot reassign a resolved request. Re-open or create a new request.' };
    }
    return { allowed: true };
  }

  // Specific lifecycle transition table
  switch (currentStatus) {
    case 'open':
      return {
        allowed: false,
        reason: 'Open requests must first be assigned to a technician before work can begin.',
      };

    case 'assigned':
      if (targetStatus === 'acknowledged') {
        // Staff or admin can mark acknowledged
        return { allowed: true };
      }
      if (targetStatus === 'in_progress') {
        // Direct jump to in progress is acceptable if work began immediately
        return { allowed: true };
      }
      return {
        allowed: false,
        reason: 'Assigned requests should be acknowledged or transitioned to in progress.',
      };

    case 'acknowledged':
      if (targetStatus === 'in_progress') {
        return { allowed: true };
      }
      return {
        allowed: false,
        reason: 'Acknowledged requests transition to In Progress once on-site work commences.',
      };

    case 'in_progress':
      if (targetStatus === 'completed') {
        return { allowed: true };
      }
      return {
        allowed: false,
        reason: 'In progress requests transition to Completed once technician submits repair evidence.',
      };

    case 'completed':
      if (targetStatus === 'verified') {
        if (userRole !== 'org_admin' && userRole !== 'school_admin') {
          return {
            allowed: false,
            reason: 'Only School Administrators or Organization Administrators can verify completed work.',
          };
        }
        return { allowed: true };
      }
      if (targetStatus === 'in_progress') {
        // Rejection / Rework: Admin determines repair is unsatisfactory
        if (userRole !== 'org_admin' && userRole !== 'school_admin') {
          return {
            allowed: false,
            reason: 'Only administrators can reject completion and send work back for rework.',
          };
        }
        return { allowed: true };
      }
      return {
        allowed: false,
        reason: 'Completed repairs must be verified by an administrator before resolution.',
      };

    case 'verified':
      if (targetStatus === 'resolved') {
        if (userRole !== 'org_admin' && userRole !== 'school_admin') {
          return {
            allowed: false,
            reason: 'Only administrators can close and resolve verified maintenance work orders.',
          };
        }
        return { allowed: true };
      }
      return {
        allowed: false,
        reason: 'Verified requests can only transition to Resolved.',
      };

    case 'resolved':
      return {
        allowed: false,
        reason: 'This work order has been verified and resolved. Create a new request if new issues arise.',
      };

    default:
      return { allowed: false, reason: 'Invalid status transition.' };
  }
}

/**
 * Returns list of next permitted statuses for a given state and role.
 */
export function getNextAllowedStatuses(
  currentStatus: MaintenanceStatus,
  userRole: UserRole
): MaintenanceStatus[] {
  return STATUS_ORDER.filter((target) => canTransitionStatus(currentStatus, target, userRole).allowed);
}
