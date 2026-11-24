interface SliceTurn {
  startDegrees: number
  endDegrees: number
}

interface AngleWalk {
  cursor: number
  total: number
  turns: SliceTurn[]
}

function addAmount(total: number, amount: number): number {
  return total + amount
}

function appendSliceTurn(walk: AngleWalk, amount: number): AngleWalk {
  const fullTurnDegrees = 360
  const sweep = (amount * fullTurnDegrees) / walk.total
  const endDegrees = walk.cursor + sweep

  const turn: SliceTurn = {
    startDegrees: walk.cursor,
    endDegrees,
  }
  const turns = walk.turns.concat(turn)

  return {
    cursor: endDegrees,
    total: walk.total,
    turns,
  }
}

export function readSliceAngles(amounts: readonly number[]): SliceTurn[] {
  const total = amounts.reduce(addAmount, 0)

  const isTotalEmpty = total == 0

  if (isTotalEmpty) {
    return []
  }

  const walked = amounts.reduce(appendSliceTurn, {
    cursor: 0,
    total,
    turns: [],
  })

  return walked.turns
}
