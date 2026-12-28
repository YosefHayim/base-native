import { describe, expect, it } from 'vitest'

import {
  type AiModel,
  findSubstitute,
  type ModelScore,
  pickThinking,
} from './model-selector-rules'

function createModel(id: string, speed: ModelScore, cost: ModelScore): AiModel {
  return { id, name: id, description: 'For letters', speed, cost }
}

const alder = createModel('alder', 4, 1)
const birch = createModel('birch', 3, 2)
const cedar = createModel('cedar', 1, 4)

describe('model selector', function describeModelSelector() {
  it('keeps the wished thinking where the model has it', function keeps() {
    const model: AiModel = {
      ...cedar,
      thinking: [{ level: 'balanced' }, { level: 'deep', note: '40 seconds' }],
    }

    expect(pickThinking(model, 'deep')?.note).toBe('40 seconds')
  })

  it('takes the nearest thinking the model has', function nearest() {
    const model: AiModel = {
      ...birch,
      thinking: [{ level: 'quick' }, { level: 'balanced' }],
    }

    expect(pickThinking(model, 'deepest')?.level).toBe('balanced')
  })

  it('never makes anybody wait longer than asked for', function shorter() {
    const model: AiModel = {
      ...birch,
      thinking: [{ level: 'quick' }, { level: 'deep' }],
    }

    expect(pickThinking(model, 'balanced')?.level).toBe('quick')
  })

  it('offers no thinking where the model has none', function none() {
    expect(pickThinking(alder, 'deep')).toBeNull()
  })

  it('replaces a model that is gone with the most similar', function similar() {
    const dogwood = createModel('dogwood', 2, 3)

    expect(findSubstitute([alder, birch, cedar, dogwood], cedar)?.id).toBe(
      'dogwood',
    )
  })

  it('counts speed too, not only what it costs', function speedCounts() {
    const slow = createModel('slow', 1, 2)
    const fast = createModel('fast', 4, 2)

    expect(findSubstitute([slow, fast, birch], birch)?.id).toBe('fast')
  })

  it('replaces it with the cheaper of two that are as near', function cheap() {
    const gone = createModel('gone', 3, 3)
    const dearer = createModel('dearer', 3, 4)

    expect(findSubstitute([dearer, birch, gone], gone)?.id).toBe('birch')
  })

  it('never offers another one that is gone too', function alsoGone() {
    const goneBirch = { ...birch, unavailable: 'Back at 14:00' }

    expect(findSubstitute([cedar, goneBirch], cedar)).toBeNull()
  })
})
