export const TILE_WIDTH = 76

interface RowRoom {
  rowWidth: number
  tileCount: number
}

export function readInitials(name = ''): string {
  const words = name.split(' ').filter(function isWord(word) {
    return word != ''
  })

  const firstLetters = words.slice(0, 2).map(function toFirstLetter(word) {
    return word.charAt(0).toUpperCase()
  })

  return firstLetters.join('')
}

// A row that goes on ends with half a tile, so the person sees there is more.
export function pickTileWidth({ rowWidth, tileCount }: RowRoom): number {
  if (rowWidth <= 0 || tileCount * TILE_WIDTH <= rowWidth) {
    return TILE_WIDTH
  }

  const wholeTiles = Math.floor(rowWidth / TILE_WIDTH)

  return rowWidth / (wholeTiles + 0.5)
}
