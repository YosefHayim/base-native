export type PillDoseState = 'waiting' | 'due' | 'missed'
export type PillShape = 'round' | 'capsule' | 'softgel' | 'pair'
export type DoseLook = PillDoseState | 'taken'

export interface PillDose {
  id: string
  label: string
  spokenLabel?: string
  state?: PillDoseState
  shape?: PillShape
  color?: string
}

interface TakeQuestion {
  look: DoseLook
  lockWaiting: boolean
  disabled: boolean
}

interface PackWalk {
  key: string
  index: number
  count: number
  columns: number
  isRightToLeft: boolean
}

// Whether a pill is gone is told only by the taken ids. The state stays what it
// was, so a pill that is put back is due, missed or waiting again.
export function readDoseLook(
  dose: PillDose,
  takenIds: readonly string[],
): DoseLook {
  if (takenIds.includes(dose.id)) {
    return 'taken'
  }

  return dose.state ?? 'waiting'
}

export function canTakeDose({ look, lockWaiting, disabled }: TakeQuestion) {
  if (disabled || look == 'taken') {
    return false
  }

  return look != 'waiting' || lockWaiting == false
}

export function putDoseBack(takenIds: readonly string[], id: string) {
  return takenIds.filter(function isAnotherDose(takenId) {
    return takenId != id
  })
}

export function listPackRows(
  doses: readonly PillDose[],
  columns: number,
): PillDose[][] {
  const rows: PillDose[][] = []
  let row: PillDose[] = []

  for (const dose of doses) {
    if (row.length == columns) {
      row = []
    }

    if (row.length == 0) {
      rows.push(row)
    }

    row.push(dose)
  }

  return rows
}

// The same dose always tears the same way, on the server and on the phone.
export function pickTear(id: string, tearCount: number): number {
  let total = 0

  for (const letter of id) {
    total += letter.charCodeAt(0)
  }

  return total % tearCount
}

// Which blister a key leads to. Undefined for a key that doesn't walk.
export function walkPack({
  key,
  index,
  count,
  columns,
  isRightToLeft,
}: PackWalk): number | undefined {
  let stepRight = 1

  if (isRightToLeft) {
    stepRight = -1
  }

  switch (key) {
    case 'ArrowRight':
      return keepInPack(index + stepRight, index, count)

    case 'ArrowLeft':
      return keepInPack(index - stepRight, index, count)

    case 'ArrowDown':
      return keepInPack(index + columns, index, count)

    case 'ArrowUp':
      return keepInPack(index - columns, index, count)

    case 'Home':
      return 0

    case 'End':
      return count - 1

    default:
      return undefined
  }
}

function keepInPack(nextIndex: number, index: number, count: number) {
  if (nextIndex < 0 || nextIndex >= count) {
    return index
  }

  return nextIndex
}
