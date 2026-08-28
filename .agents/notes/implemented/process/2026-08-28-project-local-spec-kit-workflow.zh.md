# Agent Note: 项目内 Spec Kit 工作流

Status: implemented

[English](2026-08-28-project-local-spec-kit-workflow.md) | 中文

## 问题

DeepSeek Harness 已定义仓库、架构、文档、测试与 Git 规则，但缺少一个项目内工作流，无法把大型功能请求依次转化为可评审的规格、技术方案、任务清单、实现过程和最终一致性检查。在临时提示词中重复这套结构，会让功能产物难以发现，也容易让需求在不同阶段之间漂移。

外部工作流也可能与仓库现有职责冲突。通用项目 constitution 可能重复或弱化 AGENTS.md，而自动创建分支可能绕过这里已经执行的受保护分支、worktree 与堆叠 PR 规则。

## 决策

仓库在 `.specify/` 下纳入 GitHub Spec Kit 1.0.1 基础设施，并在 `.agents/skills/speckit-*` 下纳入相应 Codex skill。已安装的工作流提供规格、澄清、规划、检查清单、任务、分析、实现、收敛及 GitHub Issue 投影 skill。功能产物存放在 `specs/<number>-<short-name>/`，而 `.specify/feature.json` 保持为当前 checkout 的本地状态。

项目 constitution 记录每项 Spec Kit 产物必须遵循的少量架构与交付原则。根目录与子树 AGENTS.md 及其所属文档仍是权威；constitution 只链接并概括这些真源，不形成相互竞争的政策文档集。

项目不安装 Spec Kit git 扩展。分支创建、worktree、PR 堆栈、受保护分支和交付报告继续遵循 AGENTS.md。Spec Kit 可以在已获授权的工作分支内组织产物，但不会扩大 Git 或外部服务操作权限。

生成的 Codex skill 保留上游正文与安装 manifest。项目移除当前 Codex skill 校验器不支持的 `compatibility` frontmatter 键；保留上游 manifest hash，可让后续 Spec Kit 刷新识别这项本地适配，而不是静默覆盖。

## 考虑过的替代方案

**只在 Notion 中保留工作流。** 知识页面可以解释流程，但无法在受其约束的代码旁提供版本化模板、可执行辅助脚本或可发现的项目级 skill。

**只把 Spec Kit 安装到用户全局 Codex 目录。** 全局安装减少仓库文件，但会使贡献者行为依赖具体机器，并让功能产物与生成它们的项目版本脱节。

**启用 Spec Kit git 扩展。** 它生成的分支生命周期会重复仓库特有的分支、worktree 与堆叠 PR 政策，造成两个 Git 操作权威。

**编写一个更小的定制工作流。** 本地仿制版本需要自行维护另一套模板和脚本，却不能删除足够多的上游行为来抵消维护成本。

## 后果

贡献者可以调用同一套版本化 `$speckit-*` 工作流，并将其规格、方案、任务与收敛产物和代码一起评审。仓库新增的生成脚本与模板需要在 Spec Kit 升级时复核，本地 skill frontmatter 适配也必须同时对照上游 release 和当前 Codex skill schema。小型改动仍无需执行完整工作流，现有仓库规则继续决定架构、测试、文档、Git 操作和外部变更。
