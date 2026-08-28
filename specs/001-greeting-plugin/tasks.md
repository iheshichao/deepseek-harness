# Tasks: Greeting Tool Plugin

## Implementation

- [x] T001 在 `scratch-plugin/src/my-plugin.ts` 实现 named-export 函数插件并注入 `tools`
- [x] T002 在 `scratch-plugin/src/my-plugin.ts` 注册带必填 `name` 参数和字符串输出的 `greet` 工具
- [x] T003 在 `scratch-plugin/cordis.yml` 添加加载本地插件的 Cordis 覆盖层
- [x] T004 在 `scratch-plugin/tsconfig.json` 添加独立严格类型检查配置

## Verification

- [x] T005 运行 `pnpm exec tsc -p scratch-plugin/tsconfig.json`
- [x] T006 直接调用注册后的 `greet`，确认 `Ada` 得到 `Hello, Ada!` 及等值文本渲染
- [x] T007 运行配置 dump，确认 `hello` 行解析到 `scratch-plugin/src/my-plugin.ts`
- [x] T008 通过真实 Web Loader 启动 `pnpm dsh web --patch ./scratch-plugin/cordis.yml --no-open --port 0`
- [x] T009 运行 `pnpm exec oxlint scratch-plugin/src/my-plugin.ts`、`pnpm run lint`、`pnpm run doc-sync` 和 `git diff --check`

## Phase 1: Convergence

- [x] T010 在 `scratch-plugin/src/my-plugin.ts` 通过 `agent/pre-step` 为每条真人消息自动执行 `greet` per FR-006 (missing)
- [x] T011 在 `scratch-plugin/src/my-plugin.ts` 仅为最终正常模型响应追加动态耗时完成文案 per FR-008/FR-009 (missing)
- [x] T012 更新 `scratch-plugin/cordis.yml` 和 `scratch-plugin/tsconfig.json` 的配置字段及依赖引用 per FR-007/plan (partial)
- [x] T013 在 `scratch-plugin/src/my-plugin.test.ts` 覆盖自动执行、中间工具响应和最终完成文案 per SC-004/Constitution IV (missing)
- [x] T014 同步持久 Web profile，复跑类型、测试、配置、Loader、lint 与文档门禁并完成真实交互验证准备 per SC-005
