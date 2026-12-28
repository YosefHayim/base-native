import type { ComponentType } from 'react'

import type { CatalogueHref } from '@/docs/catalogue'

// How a part stands in its row: a phone, a sheet with its own ground, freely on
// the ground of the row, or on a plate in the chosen color.
export type PartLook = 'phone' | 'sheet' | 'free' | 'brand'

export type RowSide = 'day' | 'night'

export interface RowPart {
  name: string
  href: CatalogueHref
  command: string
  look: PartLook
  // In a row that is 500 pixels high. The row makes it larger or smaller.
  width: number
  // Its place is this high before the part is there, so nothing moves later.
  height: number
  // For a part that is higher than the row.
  scale?: number
  Part: ComponentType
}

// Parts that share one place in the row. The first one is next to the edge
// between the rows, and the second one is behind it.
export type RowColumn = readonly RowPart[]
