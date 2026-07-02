# Implementation Workflow

Version: 1.0.0

---

# Purpose

This document defines the official implementation workflow for KiraPass.

Every engineering task, regardless of size, follows the same decision process.

The objective is to ensure architectural consistency, predictable execution and production-quality outcomes.

Engineering quality is determined by process discipline rather than development speed.

---

# Core Principle

No implementation begins with code.

Every implementation begins with understanding.

---

# Standard Workflow

Every implementation follows the sequence below.

## Phase 1 — Understand

Before proposing any solution:

* Understand the business objective.
* Identify the affected domain.
* Identify existing architecture.
* Review Architecture Freeze.
* Review Engineering Brain.
* Review relevant ADRs.
* Review active sprint scope.

Engineering must understand the system before changing it.

---

## Phase 2 — Verify

Verify current implementation using evidence.

Evidence includes:

* Source code
* Database schema
* Existing APIs
* Runtime behavior
* Tests
* Approved documentation

Never assume current behavior.

Always verify it.

---

## Phase 3 — Impact Analysis

Determine the implementation impact.

Evaluate:

* Security impact
* Tenant isolation
* Existing workflows
* Database impact
* API compatibility
* UI implications
* Operational impact
* Technical debt

Every implementation should have a clearly understood impact.

---

## Phase 4 — Architecture Validation

Confirm that the proposed implementation:

* Preserves Architecture Freeze.
* Preserves protected domains.
* Preserves security.
* Preserves business rules.
* Preserves engineering principles.

If architectural uncertainty exists, implementation pauses.

---

## Phase 5 — Design

Design the implementation before writing code.

The design should define:

* Files affected
* New components
* Existing components reused
* Database changes
* API changes
* Validation strategy
* Rollback considerations

Good engineering minimizes surprises.

---

## Phase 6 — Implementation

Only after previous phases are complete:

* Implement incrementally.
* Prefer extending existing code.
* Avoid unnecessary abstraction.
* Keep changes localized.
* Maintain readability.

Every commit should remain understandable.

---

## Phase 7 — Verification

Implementation must be verified.

Verification may include:

* Type checking
* Build validation
* Unit tests
* Integration tests
* Manual verification
* Runtime verification

Code without verification is incomplete.

---

## Phase 8 — Documentation

Update documentation when required.

Possible updates include:

* ADR
* Sprint documentation
* README
* CLAUDE.md
* Engineering Brain
* Architecture Freeze (Founder approval only)

Documentation preserves institutional knowledge.

---

## Phase 9 — Production Readiness

Before completion, confirm:

* No architectural regression
* No security regression
* No tenant isolation regression
* No API regression
* No unnecessary complexity
* Documentation updated

Engineering completes only after production readiness.

---

# AI Workflow

AI agents must never skip workflow phases.

AI should:

Understand.

Verify.

Analyze.

Design.

Implement.

Verify.

Document.

Skipping steps reduces engineering quality.

---

# Emergency Fixes

Critical production incidents may temporarily shorten the workflow.

However:

* Root cause analysis remains mandatory.
* Documentation must be completed afterward.
* Permanent fixes replace temporary fixes.

Emergency speed never removes engineering responsibility.

---

# Engineering Completion Checklist

An implementation is complete only when:

✓ Business objective achieved

✓ Architecture preserved

✓ Security preserved

✓ Verification completed

✓ Documentation updated

✓ Production readiness confirmed

Completion is defined by quality—not by code quantity.

---

# Final Principle

Engineering excellence comes from disciplined execution.

Following a consistent workflow produces software that remains reliable, understandable and maintainable over time.
