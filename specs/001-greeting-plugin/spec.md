# Feature Specification: Greeting Tool Plugin

**Feature ID**: `001-greeting-plugin`

**Feature Branch**: `feature/speckit-integration`

**Status**: Complete

**Source**: [DeepSeek Harness: 开发一个工具](https://deepseek-harness.github.io/deepseek-harness/develop/basic/tool)

## Goal

提供一个可通过 Cordis 覆盖层加载的交互生命周期插件。插件保留模型可调用的 `greet` 工具，并在每条真人消息进入模型前自动执行该工具；最终正常回答结束时追加带真实耗时的完成消息。

## User Scenario

**Given** Web profile 加载 `scratch-plugin/cordis.yml`，**When** 用户发送任意问题，**Then** 插件在模型处理前自动执行 `greet`，并在最终正常回答后追加 `老板我任务处理结束了，共耗时 <秒数>秒`。

## Functional Requirements

- **FR-001**: 插件必须使用函数插件的 named exports，并导出 `name`、`inject` 和 `apply`。
- **FR-002**: 插件必须注入 `tools` 服务，并通过 `ctx.tools.register()` 注册名为 `greet` 的工具。
- **FR-003**: `greet` 必须接受必填字符串参数 `name`。
- **FR-004**: `greet` 必须返回 `Hello, <name>!`，并把该规范值渲染成文本内容。
- **FR-005**: Cordis 覆盖层必须通过一个稳定行 ID 加载本地插件文件。
- **FR-006**: 每条来源为真人用户的消息进入模型前，插件必须通过工具执行流水线自动执行一次 `greet`，不得依赖模型自行选择工具。
- **FR-007**: 自动执行使用可配置的称呼；完成文案及其秒数占位符也必须通过 Cordis 配置提供。
- **FR-008**: 最终无工具调用且正常结束的模型回答必须追加 `老板我任务处理结束了，共耗时 <秒数>秒`；耗时从该轮首条真人消息进入处理开始，按秒向上取整。
- **FR-009**: 包含工具调用的中间模型响应、失败、中止和达到 token 上限的响应不得提前追加完成文案。

## Success Criteria

- **SC-001**: 插件通过仓库 TypeScript 配置的严格类型检查。
- **SC-002**: 使用 `Ada` 直接执行注册后的工具会得到 `Hello, Ada!` 及等值文本渲染结果。
- **SC-003**: Web profile 能通过真实 Loader 完成配置树挂载并启动服务。
- **SC-004**: 关键路径测试证明真人消息自动执行一次 `greet`，工具调用中间响应不追加文案，随后最终回答只追加一次真实耗时文案。
- **SC-005**: 持久 Web profile 重启后，无需 `--patch` 即可在真实交互中观察自动执行日志和最终完成文案。

## Scope

本功能只包含本地示例插件、Cordis 覆盖层、交互生命周期行为、关键路径测试和独立类型检查配置。不包含 npm 包、bundle、发布流程、客户端组件或 Plugin Doctor。
