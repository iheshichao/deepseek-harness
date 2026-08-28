<!--
Sync Impact Report
- Version change: template -> 1.0.0
- Added principles: Plugins Own Behavior; Model-Visible Means Logged; Complete Capability Relationships; Proportionate Verification; Current Documentation and Decisions
- Added sections: Repository Constraints; Spec-Driven Workflow
- Removed sections: none
- Deferred items: none
-->
# DeepSeek Harness Constitution

## Core Principles

### I. Plugins Own Behavior

Runtime behavior MUST attach to a documented Cordis service or event extension point. The agent loop, model adapters, tools, persistence, and product entry points remain replaceable plugins; changing `agent-loop` requires an architecture update that explains why existing extension points are insufficient.

### II. Model-Visible Means Logged

Anything included in a model request MUST be reconstructable from the append-only session log. A new model-visible input requires a typed session event, replay projection, and the TypeScript and Python SDK updates required by the owning session contract.

### III. Complete Capability Relationships

A swappable capability MUST account for Service Definition, Service Provider, and Consumer roles. Extensions depend on Service Definitions rather than concrete providers, service requirements use `inject`, deployment-varying choices use validated configuration, and registrations unwind through Cordis effects.

### IV. Proportionate Verification

Every change MUST run the smallest checks that prove its affected behavior. Product- or model-visible behavior requires a keyless assembled-application snapshot, capability lifecycle changes require unit and e2e coverage, and published paths require their relevant build or package smoke checks.

### V. Current Documentation and Decisions

Code, JSDoc, package documentation, and affected subsystem references MUST describe the same current behavior. Every non-trivial change adds or updates an Agent Note that retains the decision, alternatives, consequences, and verification facts that code cannot express.

## Repository Constraints

- The root and applicable subtree [AGENTS.md](../../AGENTS.md) files are authoritative for repository work; this constitution summarizes their constraints and cannot weaken or replace them.
- Packages remain ESM, compile under strict TypeScript, use package names across package boundaries, and keep source-plane checks independent of built artifacts unless a check explicitly consumes `lib/`.
- Misconfiguration fails at load or the earliest resolvable point, opaque cross-package identifiers use branded types, and security-sensitive values never enter logs or committed configuration.
- Changes stay narrowly scoped, preserve unrelated work, update affected English and Chinese documentation together, and follow repository-specific Agent Note, test, snapshot, and Git delivery rules.

## Spec-Driven Workflow

- Substantial features MAY use `$speckit-specify`, `$speckit-clarify`, `$speckit-plan`, `$speckit-tasks`, `$speckit-analyze`, `$speckit-implement`, and `$speckit-converge` in that order where each optional step adds value.
- Feature artifacts live under `specs/<number>-<short-name>/`; specification, plan, tasks, and implementation MUST remain mutually consistent, and convergence appends only genuinely remaining work.
- Small, local changes MUST NOT be forced through the complete workflow when direct implementation and proportionate verification are clearer.
- The Spec Kit git extension is not installed. The repository's branch, worktree, stack, and protected-branch rules exclusively own Git operations.

## Governance

Amendments require a non-trivial process Agent Note, a semantic constitution version bump, and verification that the active Spec Kit templates and skills still honor the revised rule. Reviewers resolve conflicts in favor of the root and applicable subtree AGENTS.md files and the current owning documentation. Every Spec Kit plan and convergence pass MUST check this constitution before accepting implementation work.

**Version**: 1.0.0 | **Ratified**: 2026-08-28 | **Last Amended**: 2026-08-28
