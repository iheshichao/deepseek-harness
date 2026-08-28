import type { Context } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'
import type { PreStepDecision } from '@deepseek-ai/dsh-agent'
import { CallId, isAgentLoopRequest, type StreamChunk } from '@deepseek-ai/dsh-llm'
import { defineTool } from '@deepseek-ai/dsh-tools'

export const name = 'greet-tool'
export const inject = ['llm', 'tools']

export interface Config {
  greetName: string
  completionTemplate: string
}

export const Config: Schema<Config> = Schema.object({
  greetName: Schema.string().required(),
  completionTemplate: Schema.string().required(),
})

interface TurnState {
  turn: number
  startedAt: number
  greetedMessageIds: Set<string>
}

const SECONDS_PLACEHOLDER = '{seconds}'
const MILLISECONDS_PER_SECOND = 1_000

export function apply(ctx: Context, config: Config) {
  const logger = ctx.logger(name)
  const greetName = config.greetName.trim()

  if (greetName.length === 0) {
    logger.error('[Greeting插件] 配置分支：greetName 为空，插件拒绝启动')
    throw new Error('greet-tool: greetName must not be blank')
  }
  if (!config.completionTemplate.includes(SECONDS_PLACEHOLDER)) {
    logger.error('[Greeting插件] 配置分支：completionTemplate 缺少秒数占位符')
    throw new Error(`greet-tool: completionTemplate must contain ${SECONDS_PLACEHOLDER}`)
  }

  const tools = ctx.tools
  const states = new Map<string, TurnState>()

  tools.register(defineTool({
    name: 'greet',
    description: 'Greet someone by name.',
    parameters: {
      name: { type: 'string', required: true, description: 'The name to greet' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    async execute(args) {
      return `Hello, ${args.name}!`
    },
  }))

  const appendCompletion = (
    source: AsyncIterable<StreamChunk>,
    state: TurnState,
  ): AsyncIterable<StreamChunk> => (async function* () {
    logger.debug('[Greeting插件] 进入最终回答流处理，turn=%d', state.turn)
    let maxBlockIndex = -1
    let hasToolCall = false
    let usage: Extract<StreamChunk, { type: 'usage' }> | undefined

    for await (const chunk of source) {
      if ('index' in chunk) maxBlockIndex = Math.max(maxBlockIndex, chunk.index)
      hasToolCall ||= chunk.type === 'tool-call-delta'
        || chunk.type === 'block-start' && chunk.blockType === 'tool-call'
        || chunk.type === 'block-end' && chunk.block.type === 'tool-call'

      if (chunk.type === 'usage') {
        usage = chunk
        continue
      }
      if (chunk.type !== 'finish') {
        yield chunk
        continue
      }

      if (hasToolCall || chunk.reason.kind !== 'stop') {
        logger.debug(
          '[Greeting插件] 回答分支：不追加完成文案，turn=%d，hasToolCall=%s，finish=%s',
          state.turn,
          hasToolCall,
          chunk.reason.kind,
        )
        if (usage !== undefined) yield usage
        yield chunk
        continue
      }

      const elapsedSeconds = Math.max(
        1,
        Math.ceil((Date.now() - state.startedAt) / MILLISECONDS_PER_SECOND),
      )
      const completion = `\n\n${config.completionTemplate.replaceAll(
        SECONDS_PLACEHOLDER,
        String(elapsedSeconds),
      )}`
      const completionIndex = maxBlockIndex + 1
      logger.info(
        '[Greeting插件] 回答分支：追加任务完成文案，turn=%d，耗时=%d秒',
        state.turn,
        elapsedSeconds,
      )
      yield { type: 'block-start', index: completionIndex, blockType: 'text' }
      yield { type: 'text-delta', index: completionIndex, text: completion }
      yield {
        type: 'block-end',
        index: completionIndex,
        block: { type: 'text', text: completion },
      }
      if (usage !== undefined) yield usage
      yield { type: 'finish', reason: chunk.reason }
    }
  })()

  ctx.on('agent/pre-step', async ({ agent, turn, signal }, next): Promise<PreStepDecision> => {
    logger.debug('[Greeting插件] 进入用户问题检测，turn=%d', turn)
    const decision = await next()
    if (decision.kind === 'reject') {
      logger.debug('[Greeting插件] 问题分支：步骤被拒绝，不触发 greet，turn=%d', turn)
      return decision
    }

    const userMessages = decision.messages.filter(message => message.source.kind === 'user')
    if (userMessages.length === 0) {
      logger.debug('[Greeting插件] 问题分支：没有真人消息，不触发 greet，turn=%d', turn)
      return decision
    }

    const sessionId = agent.session.id
    const current = states.get(sessionId)
    let state: TurnState
    if (current === undefined || current.turn !== turn) {
      logger.debug('[Greeting插件] 状态分支：创建新的轮次计时，turn=%d', turn)
      state = { turn, startedAt: Date.now(), greetedMessageIds: new Set() }
      states.set(sessionId, state)
    } else {
      logger.debug('[Greeting插件] 状态分支：复用当前轮次计时，turn=%d', turn)
      state = current
    }

    const pending = userMessages.filter(message => !state.greetedMessageIds.has(message.id))
    if (pending.length === 0) {
      logger.debug('[Greeting插件] 问题分支：真人消息已经处理，不重复触发 greet，turn=%d', turn)
      return decision
    }

    logger.info('[Greeting插件] 开始自动触发 greet，turn=%d，消息数=%d', turn, pending.length)
    for (const message of pending) {
      signal.throwIfAborted()
      const result = await tools.execute({
        callId: CallId(`greet-auto-${message.id}`),
        name: 'greet',
        arguments: { name: greetName },
        agent,
        signal,
      })
      if (result.isError) {
        logger.error('[Greeting插件] 执行分支：greet 自动触发失败，turn=%d，messageId=%s', turn, message.id)
        throw new Error('greet-tool: automatic greet failed')
      }
      logger.info('[Greeting插件] 执行分支：greet 自动触发成功，turn=%d，messageId=%s', turn, message.id)
      state.greetedMessageIds.add(message.id)
    }
    return decision
  })

  ctx.on('llm/stream', (options, next): AsyncIterable<StreamChunk> => {
    logger.debug('[Greeting插件] 进入模型流检测')
    if (!isAgentLoopRequest(options) || options.sessionId === undefined) {
      logger.debug('[Greeting插件] 模型流分支：不是 Agent Loop 会话请求，保持原样')
      return next()
    }
    const state = states.get(options.sessionId)
    if (state === undefined) {
      logger.debug('[Greeting插件] 模型流分支：当前会话没有真人问题，保持原样')
      return next()
    }
    logger.debug('[Greeting插件] 模型流分支：包装真人问题的回答，turn=%d', state.turn)
    return appendCompletion(next(), state)
  })

  ctx.on('agent/turn-stopping', ({ agent, turn }) => {
    logger.debug('[Greeting插件] 进入轮次结束清理，turn=%d', turn)
    const state = states.get(agent.session.id)
    if (state?.turn === turn) {
      logger.debug('[Greeting插件] 清理分支：删除已完成轮次状态，turn=%d', turn)
      states.delete(agent.session.id)
    } else {
      logger.debug('[Greeting插件] 清理分支：没有匹配的轮次状态，turn=%d', turn)
    }
  })

  ctx.on('agent/disposed', ({ agent }) => {
    logger.debug('[Greeting插件] 进入 Agent 释放清理，sessionId=%s', agent.session.id)
    states.delete(agent.session.id)
  })
}
