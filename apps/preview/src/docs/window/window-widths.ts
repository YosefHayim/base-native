import type { WindowLook } from './window-look'

// Narrower windows show the list of components as a drawer.
export const narrowestWindowWithList = 1180
export const narrowestWindowWithTopLinks = 960
export const narrowestWindowWithMenu = 900
export const narrowestWindowWithRow = 640
export const narrowestTablet = 600
export const narrowestWindowWithWideBar = 360

export const listWidth = 248
export const listMargin = 16
export const pageSide = 32

// Where the words of a page start, beside the floating list.
export const pageStart = listMargin + listWidth + 40

export const pageSideLooks: WindowLook[] = [
  { below: narrowestWindowWithList, look: { paddingInlineStart: pageSide } },
  { below: narrowestWindowWithRow, look: { paddingInline: 16 } },
]
