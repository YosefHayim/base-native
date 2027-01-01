import { DepartureBoard } from 'touchmade/departure-board'

import copy from '@/copy/departure-board.json'

const sampleColumns = [{ cells: 7 }, { cells: 1, accent: true }]

export function DepartureBoardCardPicture() {
  return (
    <DepartureBoard
      columns={sampleColumns}
      label={copy.sampleLabel}
      rows={copy.sampleRows}
    />
  )
}
