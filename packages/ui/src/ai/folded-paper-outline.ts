import { writeLine } from '../words-and-labels/path-text'
import type { Corner } from './folded-paper-sheet'

export interface OutlineCorner {
  corner: Corner
  x: number
  y: number
}

interface Edge {
  start: OutlineCorner
  end: OutlineCorner
}

// Draws the edge around panels that have the same light. A crease that is not
// folded lies between two of them, so it leaves no line on the paper.
export function drawPlaneEdges(
  panels: readonly (readonly OutlineCorner[])[],
): string {
  const waitingEdges = findOuterEdges(panels)
  let outlines = ''

  while (waitingEdges.length > 0) {
    outlines += `${writeLine(takeOneLoop(waitingEdges))}z`
  }

  return outlines
}

// All panels go the same way round, so two neighbors go along the edge between
// them in opposite directions.
function findOuterEdges(panels: readonly (readonly OutlineCorner[])[]): Edge[] {
  const edges = panels.flatMap(listEdges)
  const endsByStart = new Map<Corner, Corner[]>()

  for (const { start, end } of edges) {
    const ends = endsByStart.get(start.corner) ?? []

    ends.push(end.corner)
    endsByStart.set(start.corner, ends)
  }

  return edges.filter(function isOuter({ start, end }) {
    const endsFromThere = endsByStart.get(end.corner) ?? []

    return endsFromThere.includes(start.corner) == false
  })
}

function listEdges(panel: readonly OutlineCorner[]): Edge[] {
  const edges: Edge[] = []
  let start = panel.at(-1)

  for (const end of panel) {
    if (start != null) {
      edges.push({ start, end })
    }

    start = end
  }

  return edges
}

// Takes the edges out that it has followed, from the first one around to it.
function takeOneLoop(waitingEdges: Edge[]): OutlineCorner[] {
  const loop: OutlineCorner[] = []
  let edge = waitingEdges.shift()

  while (edge != null) {
    const { end } = edge

    loop.push(end)

    const nextPlace = waitingEdges.findIndex(function goesOn({ start }) {
      return start.corner == end.corner
    })

    if (nextPlace == -1) {
      return loop
    }

    edge = waitingEdges.splice(nextPlace, 1).at(0)
  }

  return loop
}
