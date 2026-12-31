import {
  findTypedRow,
  isLetter,
  readNextRow,
  readSidewaysStep,
} from '../../overlays/panel-keys'

export interface Category {
  // Different for every category of the tree.
  id: string
  label: string
  // Also stops everything inside it.
  disabled?: boolean
  children?: readonly Category[]
}

// How much of a category is picked.
export type PickedPart = 'none' | 'some' | 'all'

export interface CategoryRow {
  category: Category
  // The top of the tree is 1.
  level: number
  // Among the categories beside it, from 1.
  place: number
  siblingCount: number
  parentId: string | null
  hasChildren: boolean
  isOpen: boolean
  isDisabled: boolean
}

export type TreeMove =
  | { kind: 'focus'; id: string }
  | { kind: 'open'; id: string }
  | { kind: 'close'; id: string }

interface PressedKey {
  key: string
  rows: readonly CategoryRow[]
  currentRow: number
  isRightToLeft: boolean
}

interface Branch {
  categories: readonly Category[]
  level: number
  parent: CategoryRow | null
}

// The rows on the screen from top to bottom. What is closed is left out.
export function listRows(
  categories: readonly Category[],
  openIds: readonly string[],
): readonly CategoryRow[] {
  function listBranch({ categories, level, parent }: Branch): CategoryRow[] {
    return [...categories.entries()].flatMap(function listCategory([
      place,
      category,
    ]) {
      const children = category.children ?? []
      const hasChildren = children.length > 0
      const isInDisabled = parent?.isDisabled ?? false

      const row = {
        category,
        level,
        place: place + 1,
        siblingCount: categories.length,
        parentId: parent?.category.id ?? null,
        hasChildren,
        isOpen: hasChildren && openIds.includes(category.id),
        isDisabled: isInDisabled || category.disabled == true,
      }

      if (row.isOpen == false) {
        return [row]
      }

      const rowsInside = listBranch({
        categories: children,
        level: level + 1,
        parent: row,
      })

      return [row, ...rowsInside]
    })
  }

  return listBranch({ categories, level: 1, parent: null })
}

// Only a category without others in it is really picked. The rest is counted
// from those, so a parent can never say something else than its children.
export function listLeafIds(category: Category): readonly string[] {
  const children = category.children ?? []

  if (children.length == 0) {
    return [category.id]
  }

  return children.flatMap(listLeafIds)
}

function listPickableLeafIds(category: Category): readonly string[] {
  const children = category.children ?? []

  if (category.disabled) {
    return []
  }

  if (children.length == 0) {
    return [category.id]
  }

  return children.flatMap(listPickableLeafIds)
}

export function countPicked(
  category: Category,
  pickedIds: readonly string[],
): number {
  const pickedLeafIds = listLeafIds(category).filter(function isPicked(id) {
    return pickedIds.includes(id)
  })

  return pickedLeafIds.length
}

export function readPickedPart(
  category: Category,
  pickedIds: readonly string[],
): PickedPart {
  const pickedCount = countPicked(category, pickedIds)

  if (pickedCount == 0) {
    return 'none'
  }

  if (pickedCount == listLeafIds(category).length) {
    return 'all'
  }

  return 'some'
}

// Picks everything in the category, or lets it go when all of it is picked.
// What is disabled stays as it is.
export function pressCategory(
  category: Category,
  pickedIds: readonly string[],
): readonly string[] {
  const pickableIds = listPickableLeafIds(category)
  const missingIds = pickableIds.filter(function isMissing(id) {
    return pickedIds.includes(id) == false
  })

  if (missingIds.length > 0) {
    return [...pickedIds, ...missingIds]
  }

  return pickedIds.filter(function isOutside(id) {
    return pickableIds.includes(id) == false
  })
}

// The keys of a tree: up and down walk, forward opens and goes in, back closes
// and goes out. A letter jumps to the next row that starts with it.
export function readTreeMove({
  key,
  rows,
  currentRow,
  isRightToLeft,
}: PressedKey): TreeMove | null {
  const row = rows[currentRow]
  const sidewaysStep = readSidewaysStep(key, isRightToLeft)

  if (row == null) {
    return null
  }

  if (sidewaysStep == 'forward') {
    return goIn(row, rows[currentRow + 1])
  }

  if (sidewaysStep == 'back') {
    return goOut(row)
  }

  if (isLetter(key) && key != ' ') {
    const rowWords = rows.map(function readLabel({ category }) {
      return category.label
    })
    const typedRow = findTypedRow({ rowWords, typed: key, currentRow })

    return focusRow(rows, typedRow)
  }

  const nextRow = readNextRow({
    key,
    rowCount: rows.length,
    currentRow,
    isRound: false,
  })

  return focusRow(rows, nextRow)
}

function goIn(
  row: CategoryRow,
  rowBelow: CategoryRow | undefined,
): TreeMove | null {
  if (row.hasChildren == false) {
    return null
  }

  if (row.isOpen == false) {
    return { kind: 'open', id: row.category.id }
  }

  if (rowBelow == null) {
    return null
  }

  return { kind: 'focus', id: rowBelow.category.id }
}

function goOut(row: CategoryRow): TreeMove | null {
  if (row.isOpen) {
    return { kind: 'close', id: row.category.id }
  }

  if (row.parentId == null) {
    return null
  }

  return { kind: 'focus', id: row.parentId }
}

function focusRow(
  rows: readonly CategoryRow[],
  rowPlace: number | null,
): TreeMove | null {
  if (rowPlace == null) {
    return null
  }

  const row = rows[rowPlace]

  if (row == null) {
    return null
  }

  return { kind: 'focus', id: row.category.id }
}
