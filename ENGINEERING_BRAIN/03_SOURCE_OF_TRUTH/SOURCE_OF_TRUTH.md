# Source of Truth Hierarchy

Version: 1.0.0

---

# Purpose

This document defines the official authority hierarchy of KiraPass engineering.

Whenever information conflicts between documents, code, specifications or AI outputs, this hierarchy determines which source is authoritative.

The objective is to eliminate ambiguity and prevent architectural drift.

Every engineer and every AI agent must follow this hierarchy.

---

# Authority Hierarchy

Engineering decisions shall follow the hierarchy below, from highest authority to lowest.

## Level 1 — Founder Decisions

Founder-approved architectural decisions have the highest authority.

This includes:

* Architecture Freeze
* Explicit Founder approvals
* Permanent business model decisions

No AI agent or engineer may override Founder decisions.

---

## Level 2 — Engineering Brain (P3)

Engineering Brain defines permanent engineering governance.

It specifies:

* Engineering principles
* Architecture protection
* Engineering workflow
* Quality requirements
* Security requirements

Engineering Brain explains how engineering must operate.

---

## Level 3 — AIOS Governance

AIOS defines organizational philosophy, governance and long-term operating principles.

It explains why the organization works the way it does.

AIOS must never contradict Architecture Freeze.

If an interpretation conflict appears, Founder approval is required.

---

## Level 4 — Architecture Decision Records (ADR)

ADR documents explain why important architectural decisions were made.

ADR documents cannot override higher authority.

They document engineering intent.

---

## Level 5 — Active Sprint Documentation

Sprint documents define the currently approved implementation scope.

Sprint documents are temporary.

Completed sprint documents become historical records.

---

## Level 6 — Repository Documentation

Repository documentation includes:

* README
* CLAUDE.md
* AGENTS.md
* Technical documentation
* Setup guides

These documents explain implementation.

They do not redefine architecture.

---

## Level 7 — Source Code

Source code represents the current implementation.

Code may contain bugs, technical debt or unfinished work.

Code alone is not considered architectural authority.

Implementation must always be interpreted together with higher-level documentation.

---

## Level 8 — Tests

Tests verify expected behavior.

Passing tests increase confidence.

Failing tests require investigation.

Tests validate implementation.

They do not define architecture.

---

## Level 9 — Runtime Verification

Observed production behavior provides evidence of actual system execution.

Runtime evidence is critical when diagnosing inconsistencies.

Unexpected runtime behavior should trigger investigation rather than immediate architectural change.

---

## Level 10 — AI Analysis

AI-generated analysis, recommendations and interpretations have the lowest authority.

AI outputs are advisory.

AI cannot redefine approved architecture.

Every recommendation must be validated against higher authority.

---

# Conflict Resolution Rules

Whenever two sources conflict:

1. Compare their authority level.
2. Follow the higher authority.
3. Investigate the lower authority.
4. Document significant discrepancies.
5. Escalate unresolved conflicts through ADR or Founder approval.

Engineering must never resolve conflicts through assumption.

---

# Documentation Responsibilities

Each document type has a distinct responsibility.

Architecture Freeze

Defines immutable architectural boundaries.

Engineering Brain

Defines engineering behavior.

AIOS

Defines governance and organizational philosophy.

ADR

Explains architectural decisions.

Sprint Documents

Define current implementation work.

Repository Documentation

Explains implementation.

Source Code

Implements approved decisions.

Tests

Verify implementation.

Runtime

Verifies actual execution.

AI

Assists engineering.

---

# Engineering Interpretation Rule

Higher-level documents define intent.

Lower-level artifacts implement intent.

Implementation must never silently redefine intent.

---

# Final Principle

When uncertainty exists, engineering must move upward through the hierarchy until a definitive authority is found.

Authority is determined by governance—not by recency, convenience or implementation effort.
