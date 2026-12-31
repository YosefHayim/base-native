import type { WindowLook } from './window-look'

// The words of the header leave room for the whole search field from here on.
export const narrowestWindowWithSearchField = 1280
// Narrower windows show the list of components as a drawer.
export const narrowestWindowWithList = 1180
// Below it the words of the header stand where the signs of the project were.
export const narrowestWindowWithSignsBesideWords = 1100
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

// The pages that are words: more room above and below them than on a phone.
export const pagePaddingLooks: WindowLook[] = [
  { below: narrowestWindowWithList, look: { paddingInlineStart: pageSide } },
  {
    below: narrowestWindowWithRow,
    look: { paddingInline: 16, paddingTop: 32, paddingBottom: 56 },
  },
]
