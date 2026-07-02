# Architecture Protection Rules

Version: 1.0.0

---

# Purpose

This document defines the architectural boundaries that Engineering must preserve.

These rules protect production-proven architecture from accidental degradation.

They are not implementation preferences.

They are architectural constraints.

Every engineer and every AI agent must respect them.

---

# Principle

Engineering extends architecture.

Engineering does not redesign architecture.

Architectural evolution requires explicit Founder approval.

---

# Protected Architecture

The following architectural decisions are considered immutable unless Architecture Freeze is officially updated.

---

# Multi-Tenant Isolation

Tenant isolation is the foundation of KiraPass.

Engineering must never introduce any implementation that weakens tenant isolation.

Protected principles include:

* Agency isolation
* Tenant isolation
* Authorization boundaries
* Data ownership
* Cross-tenant protection

Every implementation must preserve these guarantees.

---

# Agency Identity

Agency identity is authoritative.

Agency identifiers must never originate from client-controlled input.

Agency identity must always originate from authenticated server context.

Any implementation that allows client-controlled tenant identity violates architecture.

---

# Authorization Model

Authorization must remain server-controlled.

Authorization decisions belong to backend services.

Frontend applications may improve user experience but never enforce security.

Security enforcement belongs to the server.

---

# Existing Domain Boundaries

Current domain boundaries are protected.

Engineering should extend existing domains before introducing new ones.

New domains require architectural justification.

Artificial fragmentation is discouraged.

---

# Production-Proven Components

Verified production components should be reused.

Replacement requires measurable architectural benefit.

Working systems should evolve rather than be rewritten.

---

# Data Integrity

Engineering must preserve:

* Referential integrity
* Auditability
* Historical consistency
* Transaction safety

Historical business records must remain trustworthy.

---

# Append-Only Domains

Business domains defined as append-only must remain append-only.

Engineering must not introduce destructive updates into these domains.

Historical truth must remain reconstructable.

---

# Public Contracts

Existing public APIs should remain backward compatible whenever reasonably possible.

Breaking changes require explicit architectural approval.

Backward compatibility protects existing integrations.

---

# Event Consistency

Business events represent historical facts.

Historical events should not be rewritten.

Corrections should create new events rather than modifying historical records whenever applicable.

---

# Security Boundaries

Protected security architecture includes:

* Authentication flow
* Authorization flow
* Refresh token lifecycle
* Audit logging
* Tenant isolation
* Ownership validation

Security architecture cannot be simplified for convenience.

---

# Infrastructure Independence

Engineering should avoid introducing unnecessary infrastructure coupling.

Technology choices should preserve future flexibility whenever practical.

Architecture must remain portable.

---

# Documentation Integrity

Architecture documentation must remain synchronized.

Whenever protected architecture changes:

* Architecture Freeze
* Engineering Brain
* ADR
* Repository documentation

must all be updated accordingly.

---

# Change Approval

The following changes require Founder approval:

* Tenant model redesign
* Authentication redesign
* Authorization redesign
* Domain restructuring
* Multi-tenant architecture changes
* Security model changes
* Business model restructuring
* Core engineering governance changes

Implementation improvements do not require Founder approval if architecture remains unchanged.

---

# AI Agent Constraint

AI agents may optimize implementations.

AI agents may improve maintainability.

AI agents may improve performance.

AI agents must never redefine protected architecture without explicit approval.

Architectural creativity is not authorized.

Architectural consistency is.

---

# Engineering Responsibility

Every implementation should answer one question before development begins:

"Does this preserve the approved architecture?"

If the answer is uncertain, implementation must pause until clarification is obtained.

---

# Final Principle

Architecture is the most valuable engineering asset of KiraPass.

Protecting architecture has higher priority than introducing new features.
