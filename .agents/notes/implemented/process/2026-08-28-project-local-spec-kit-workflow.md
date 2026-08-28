# Agent Note: Project-local Spec Kit workflow

Status: implemented

English | [中文](2026-08-28-project-local-spec-kit-workflow.zh.md)

## Problem

DeepSeek Harness defines repository, architecture, documentation, testing, and Git rules, but it has no project-local workflow that turns a substantial feature request into a reviewable specification, technical plan, task list, implementation pass, and final consistency check. Repeating that structure in ad hoc prompts makes feature artifacts difficult to discover and lets requirements drift between stages.

An external workflow can also conflict with repository ownership. Generic project constitutions may duplicate or weaken AGENTS.md, and automatic branch creation may bypass the protected-branch, worktree, and stacked-PR rules already enforced here.

## Decision

The repository carries GitHub Spec Kit 1.0.1 infrastructure under `.specify/` and its Codex skills under `.agents/skills/speckit-*`. The installed workflow supplies specification, clarification, planning, checklist, task, analysis, implementation, convergence, and GitHub-Issue projection skills. Feature artifacts live under `specs/<number>-<short-name>/`, while `.specify/feature.json` remains checkout-local state.

The project constitution records the small set of architectural and delivery principles that every Spec Kit artifact must apply. Root and subtree AGENTS.md files and the owning documentation remain authoritative; the constitution links and summarizes those sources instead of becoming a competing policy corpus.

The Spec Kit git extension is not installed. Repository branch creation, worktrees, PR stacks, protected branches, and delivery reporting continue to follow AGENTS.md. Spec Kit may organize artifacts inside an already authorized working branch but does not broaden Git or external-service authority.

The generated Codex skills retain their upstream bodies and installation manifest. Their unsupported `compatibility` frontmatter key is removed so the repository's Codex skill validator accepts them; retaining the upstream manifest hash makes a future Spec Kit refresh recognize that local adaptation instead of silently overwriting it.

## Alternatives considered

**Keep the workflow only in Notion.** A knowledge page explains the process but cannot provide versioned templates, executable helpers, or discoverable project-local skills beside the code they govern.

**Install Spec Kit only in a user's global Codex directory.** Global installation avoids repository files but makes contributor behavior machine-dependent and disconnects feature artifacts from the project version that produced them.

**Enable the Spec Kit git extension.** Its generated branch lifecycle duplicates repository-specific branch, worktree, and stacked-PR policy and creates two authorities for Git operations.

**Write a smaller custom workflow.** A local imitation would own another set of templates and scripts without deleting enough upstream behavior to justify the maintenance cost.

## Consequences

Contributors can invoke one versioned `$speckit-*` workflow and review its specification, plan, tasks, and convergence artifacts with the code. The repository gains generated scripts and templates that must be reviewed when Spec Kit is upgraded, and local skill frontmatter adaptation must be rechecked against both the upstream release and the current Codex skill schema. Small changes remain outside the complete workflow, and existing repository rules continue to decide architecture, tests, documentation, Git actions, and external mutations.
