import type { AuditEvent } from '../audit/audit-event.type';

/**
 * Semantic marketplace domain events. These are recorded into the EXISTING
 * Activity system (AuditService) — this is NOT a new event bus. They add
 * structured, relationship-aware entries (applicationId/listingId/tenantId)
 * that the generic HTTP AuditInterceptor does not capture, giving Dashboard,
 * CRM and the activity Timeline an explicit domain-event stream to read.
 */
export const DOMAIN_EVENTS = {
  LISTING_PUBLISHED: 'LISTING_PUBLISHED',
  APPLICATION_CREATED: 'APPLICATION_CREATED',
  APPLICATION_SELECTED: 'APPLICATION_SELECTED',
  LEASE_CREATED: 'LEASE_CREATED',
} as const;

export type DomainEventAction =
  (typeof DOMAIN_EVENTS)[keyof typeof DOMAIN_EVENTS];

/** Build an AuditEvent for a domain event. Consumed by AuditService.log(). */
export function domainEvent(
  action: DomainEventAction,
  resource: string,
  metadata: Record<string, unknown>,
): AuditEvent {
  return {
    eventType: 'domain.mutation',
    action,
    resource,
    metadata: metadata as Record<string, any>,
  };
}
