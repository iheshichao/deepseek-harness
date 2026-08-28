# Implementation Plan: Greeting Tool Plugin

## Summary

在官方基础教程的 `greet` 工具上增加插件级交互生命周期行为。实现复用 `tools` 执行流水线、`agent/pre-step` 和 `llm/stream` 扩展点，不修改 `agent-loop`，不新增 package、服务或产品默认组合。

## Structure

```text
scratch-plugin/
├── cordis.yml
├── tsconfig.json
├── vitest.config.ts
└── src/
    ├── my-plugin.ts
    └── my-plugin.test.ts
```

## Implementation

- `my-plugin.ts` 使用 named exports 声明函数插件，注入 `tools` 与 `llm`，注册 `greet`，并通过 `agent/pre-step` 为每条真人消息自动执行该工具。
- `my-plugin.ts` 包装 Agent Loop 的最终模型流：工具调用响应保持原样，正常终止的最终回答追加按真实墙钟计算的完成文案。
- `cordis.yml` 作为 Web profile 的本地覆盖层，通过绝对路径加载插件，并提供称呼与完成文案模板。
- `tsconfig.json` 复用仓库 TypeScript 规则以及 Cordis、Schemastery、Agent、LLM、System Prompt 和 tools project references。
- `my-plugin.test.ts` 通过真实 ToolRuntime 和 Cordis 事件流水线验证自动执行、工具步骤与最终文案。

## Verification

类型检查验证源码约束；关键路径测试验证自动工具执行和最终流转换；配置 dump 验证持久覆盖层；真实 Web Loader 与人工交互验证插件进入完整组合。仓库 lint 和文档检查验证改动未破坏现有约束。
