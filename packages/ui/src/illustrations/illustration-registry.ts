export type IllustrationSize = 'sm' | 'md' | 'lg'

export interface IllustrationDesign {
  canvas: number
  height: number
  // The side of the plate that own content stands on, and of a mark on it.
  plate: number
  mark: number
  // A small picture leaves out the parts that would only be dust.
  isDetailed: boolean
}

export function readIllustrationDesign(
  size: IllustrationSize,
): IllustrationDesign {
  switch (size) {
    case 'sm':
      return SMALL_DESIGN

    case 'md':
      return MEDIUM_DESIGN

    case 'lg':
      return LARGE_DESIGN

    default:
      throw new Error('illustration size is unknown')
  }
}

const SMALL_DESIGN: IllustrationDesign = {
  canvas: 96,
  height: 77,
  plate: 36,
  mark: 18,
  isDetailed: false,
}

const MEDIUM_DESIGN: IllustrationDesign = {
  canvas: 176,
  height: 141,
  plate: 65,
  mark: 30,
  isDetailed: true,
}

const LARGE_DESIGN: IllustrationDesign = {
  canvas: 280,
  height: 224,
  plate: 104,
  mark: 48,
  isDetailed: true,
}
