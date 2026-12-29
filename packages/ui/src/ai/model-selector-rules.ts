// How long a model may think before it answers, from least to most.
export type ThinkingLevel = 'quick' | 'balanced' | 'deep' | 'deepest'

// From 1, slow or cheap, to 4, fast or expensive.
export type ModelScore = 1 | 2 | 3 | 4

export const MOST_SCORE = 4

export interface ModelThinking {
  level: ThinkingLevel
  // What it means here, such as "About 20 seconds, 3 credits".
  note?: string | undefined
}

export interface AiModel {
  id: string
  name: string
  // What it is good at, in a few words.
  description: string
  speed: ModelScore
  cost: ModelScore
  badge?: string | undefined
  // From least to most. Without it the model always answers at once.
  thinking?: readonly ModelThinking[] | undefined
  // Why it can't be chosen now, such as "Back at 14:00".
  unavailable?: string | undefined
}

export interface ModelChoice {
  modelId: string
  thinking: ThinkingLevel | null
}

export const LEVELS_BY_LENGTH: readonly ThinkingLevel[] = [
  'quick',
  'balanced',
  'deep',
  'deepest',
]

export function findModel(
  models: readonly AiModel[],
  modelId: string,
): AiModel | undefined {
  return models.find(function hasId(model) {
    return model.id == modelId
  })
}

// The wished level, or the nearest one that the model has. Of two that are just
// as near, the shorter one: nobody waits longer than they asked for.
export function pickThinking(
  model: AiModel,
  wishedLevel: ThinkingLevel,
): ModelThinking | null {
  const { thinking = [] } = model
  const wishedPlace = LEVELS_BY_LENGTH.indexOf(wishedLevel)
  let nearestThinking: ModelThinking | null = null
  let shortestDistance = Number.POSITIVE_INFINITY

  for (const offeredThinking of thinking) {
    const place = LEVELS_BY_LENGTH.indexOf(offeredThinking.level)
    const distance = Math.abs(place - wishedPlace)

    if (distance < shortestDistance) {
      nearestThinking = offeredThinking
      shortestDistance = distance
    }
  }

  return nearestThinking
}

// The model most like one that is gone. Of two that are just as near, the
// cheaper one: nobody pays more without asking for it.
export function findSubstitute(
  models: readonly AiModel[],
  goneModel: AiModel,
): AiModel | null {
  const otherModels = models.filter(function canReplace(model) {
    return model.id != goneModel.id && model.unavailable == null
  })
  const cheapestFirst = otherModels.sort(function byCost(first, second) {
    return first.cost - second.cost
  })
  let nearestModel: AiModel | null = null
  let shortestDistance = Number.POSITIVE_INFINITY

  for (const model of cheapestFirst) {
    const distance =
      Math.abs(model.speed - goneModel.speed) +
      Math.abs(model.cost - goneModel.cost)

    if (distance < shortestDistance) {
      nearestModel = model
      shortestDistance = distance
    }
  }

  return nearestModel
}
