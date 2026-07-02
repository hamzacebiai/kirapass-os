# Review Notes

Version: 1.0.0

---

# Purpose

Review Notes preserve the conclusions reached during engineering reviews.

They document important findings, accepted risks, rejected approaches and future considerations.

Review Notes are part of the engineering memory of KiraPass.

They prevent important knowledge from being lost after code reviews or AI conversations.

---

# Engineering Philosophy

A review is valuable only if its conclusions remain accessible.

Knowledge that exists only inside conversations is temporary.

Knowledge recorded in the repository becomes permanent.

---

# When Review Notes Are Required

Review Notes should be created whenever a review includes:

* Architectural observations
* Security findings
* Performance concerns
* Business rule clarification
* Technical debt identification
* Important implementation trade-offs
* Accepted temporary limitations
* Future improvement opportunities

Minor code style comments do not require Review Notes.

---

# Standard Structure

Every Review Note should contain:

## Identifier

Example:

RN-001

RN-002

RN-003

Identifiers are permanent.

---

## Date

Review completion date.

---

## Reviewer

Human reviewer or AI system.

Examples:

Founder

Claude Web

Claude Code

ChatGPT

Engineering Team

---

## Scope

What was reviewed?

Example:

Tenant Messaging

Authentication

Lease Workflow

Trust Score

Dashboard

---

## Findings

List verified observations.

Only include facts confirmed through documentation, implementation or runtime verification.

Do not include assumptions.

---

## Accepted Decisions

Document decisions confirmed during the review.

These become part of the engineering history.

---

## Risks

Document any identified risks.

For each risk include:

* Severity
* Likelihood
* Suggested mitigation

---

## Technical Debt

Document any debt intentionally accepted.

Include the reason it was accepted.

Temporary debt should always have a future review point.

---

## Follow-up Actions

List future work if required.

Example:

* Create ADR
* Update documentation
* Improve tests
* Performance optimization
* Security review

---

# AI Responsibilities

AI agents should:

Review existing Review Notes before proposing architectural changes.

Avoid repeating already resolved discussions.

Reference previous Review Notes when applicable.

Never ignore documented engineering conclusions.

---

# Relationship With ADR

Review Notes are not ADRs.

Review Notes record observations.

ADRs record decisions.

If a review results in an architectural decision, an ADR should be created.

---

# Relationship With Architecture Freeze

Review Notes must never override Architecture Freeze.

If a review identifies a necessary architectural change, Founder approval is required before updating the Architecture Freeze.

---

# Documentation Policy

Review Notes should remain concise.

Focus on engineering value rather than conversation history.

Avoid duplicating information already stored in ADRs or other documentation.

---

# Long-Term Engineering Memory

Review Notes contribute to the institutional memory of KiraPass.

They allow future engineers and AI systems to understand:

* what was reviewed,
* what was accepted,
* what risks were identified,
* what work remains,
* and why certain trade-offs were made.

---

# Final Principle

A review is complete only when its conclusions become part of the permanent engineering knowledge of KiraPass.

Engineering memory is as valuable as engineering implementation.
s