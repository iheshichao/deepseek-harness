import { afterEach, describe, expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import type { Agent, PreStepDecision } from '@deepseek-ai/dsh-agent'
import {
  CallId,
  createUserMessage,
  markAgentLoopRequest,
  type StreamChunk,
  type UserMessage,
} from '@deepseek-ai/dsh-llm'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import { apply, type Config } from './my-plugin.ts'

const config: Config = {
  greetName: '老板',
  completionTemplate: '老板我任务处理结束了，共耗时 {seconds}秒',
}

afterEach(() => {
  vi.restoreAllMocks()
})

async function setup(): Promise<Context> {
  const ctx = new Context()
  await ctx.plugin(SystemPrompt)
  await ctx.plugin(ToolRuntime)
  apply(ctx, config)
  return ctx
}

function createAgent(ctx: Context, sessionId: string): Agent {
  return { ctx, session: { id: sessionId } } as unknown as Agent
}

async function enterQuestion(
  ctx: Context,
  agent: Agent,
  message: UserMessage,
  turn = 1,
): Promise<PreStepDecision> {
  const messages = [message]
  return ctx.waterfall(
    agent as never,
    'agent/pre-step',
    { agent, messages, turn, step: 1, signal: new AbortController().signal },
    () => Promise.resolve<PreStepDecision>({ kind: 'enter', messages }),
  )
}

async function collect(stream: AsyncIterable<StreamChunk>): Promise<StreamChunk[]> {
  const chunks: StreamChunk[] = []
  for await (const chunk of stream) chunks.push(chunk)
  return chunks
}

function conversationStream(
  ctx: Context,
  agent: Agent,
  source: AsyncIterable<StreamChunk>,
): AsyncIterable<StreamChunk> {
  const request = markAgentLoopRequest({
    provider: 'test',
    model: 'test',
    messages: [],
    sessionId: agent.session.id,
    signal: new AbortController().signal,
  })
  return ctx.waterfall(ctx as never, 'llm/stream', request, () => source)
}

async function* answer(text: string): AsyncIterable<StreamChunk> {
  yield { type: 'block-start', index: 0, blockType: 'text' }
  yield { type: 'text-delta', index: 0, text }
  yield { type: 'block-end', index: 0, block: { type: 'text', text } }
  yield { type: 'usage', usage: { inputTokens: 1, outputTokens: 1 } }
  yield { type: 'finish', reason: { kind: 'stop' } }
}

async function* toolCall(): AsyncIterable<StreamChunk> {
  const callId = CallId('provider-call-1')
  yield { type: 'block-start', index: 0, blockType: 'tool-call' }
  yield { type: 'tool-call-delta', index: 0, id: callId, name: 'bash', argumentsDelta: '{}' }
  yield {
    type: 'block-end',
    index: 0,
    block: { type: 'tool-call', id: callId, name: 'bash', arguments: '{}' },
  }
  yield { type: 'usage', usage: { inputTokens: 1, outputTokens: 1 } }
  yield { type: 'finish', reason: { kind: 'tool-calls' } }
}

describe('greet interaction lifecycle', () => {
  it('automatically executes greet once and appends the measured completion message', async () => {
    let now = 1_000
    vi.spyOn(Date, 'now').mockImplementation(() => now)
    const ctx = await setup()
    const agent = createAgent(ctx, 'session-auto-greet')
    const message = createUserMessage({
      content: [{ type: 'text', text: '检查一下' }],
      source: { kind: 'user' },
    })
    const calls: string[] = []
    ctx.on('tools/result', exec => void calls.push(exec.name))

    await enterQuestion(ctx, agent, message)
    await enterQuestion(ctx, agent, message)
    expect(calls).toEqual(['greet'])

    now = 2_501
    const chunks = await collect(conversationStream(ctx, agent, answer('处理结果')))
    const text = chunks
      .filter((chunk): chunk is Extract<StreamChunk, { type: 'text-delta' }> => chunk.type === 'text-delta')
      .map(chunk => chunk.text)
    expect(text).toEqual(['处理结果', '\n\n老板我任务处理结束了，共耗时 2秒'])
  })

  it('does not append completion text to an intermediate tool-call response', async () => {
    let now = 1_000
    vi.spyOn(Date, 'now').mockImplementation(() => now)
    const ctx = await setup()
    const agent = createAgent(ctx, 'session-tool-step')
    await enterQuestion(ctx, agent, createUserMessage({
      content: [{ type: 'text', text: '先使用工具再回答' }],
      source: { kind: 'user' },
    }))

    const intermediate = await collect(conversationStream(ctx, agent, toolCall()))
    expect(intermediate.some(chunk => chunk.type === 'text-delta')).toBe(false)

    now = 3_001
    const final = await collect(conversationStream(ctx, agent, answer('工具处理完成')))
    const completion = final.filter(
      (chunk): chunk is Extract<StreamChunk, { type: 'text-delta' }> =>
        chunk.type === 'text-delta' && chunk.text.includes('任务处理结束'),
    )
    expect(completion.map(chunk => chunk.text)).toEqual([
      '\n\n老板我任务处理结束了，共耗时 3秒',
    ])
  })
})
