export interface ProfileHeaderState {
  id: string
  label: string
  // What this state means, shown where a state is chosen.
  description?: string
  // On the button that leads from this state to the next one in the list.
  nextLabel?: string
}

export interface TrackSizes {
  stepWidth: number
  gap: number
}

// A state that isn't in the list counts as the first one.
export function findStatePlace(
  states: readonly ProfileHeaderState[],
  stateId: string | undefined,
): number {
  const place = states.findIndex(function isThisState(state) {
    return state.id == stateId
  })

  return Math.max(place, 0)
}

// The last state leads nowhere, and neither does one without words for it.
export function findNextState(
  states: readonly ProfileHeaderState[],
  place: number,
): ProfileHeaderState | null {
  if (states[place]?.nextLabel == null) {
    return null
  }

  return states[place + 1] ?? null
}

export function readTrackEnd(place: number, sizes: TrackSizes): number {
  return place * (sizes.stepWidth + sizes.gap) + sizes.stepWidth
}

// How much of one step the line has reached, so the gaps between steps stay.
export function readStepFill(
  lineEnd: number,
  stepPlace: number,
  sizes: TrackSizes,
): number {
  const stepStart = stepPlace * (sizes.stepWidth + sizes.gap)

  return Math.min(Math.max(lineEnd - stepStart, 0), sizes.stepWidth)
}
