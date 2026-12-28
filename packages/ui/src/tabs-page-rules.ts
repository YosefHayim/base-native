// Pages are laid out from left to right on every platform, so a right-to-left
// app has its first page at the far right.
export interface PagesPlace {
  pageCount: number
  pageWidth: number
  isRightToLeft: boolean
}

interface ChosenPageMoment {
  // Pages from the first one, 1.5 is halfway between the second and the third.
  position: number
  chosenPage: number
  pageCount: number
}

// A page is called like its tab. A space would split the id in two.
export function writeTabId(tabsId: string, tab: string): string {
  return `${tabsId}-${encodeURIComponent(tab)}`
}

// A finger that rests in the middle must not flip the choice back and forth, so
// a page is chosen a little after halfway.
const SHARE_TO_CHOOSE_A_PAGE = 0.6
const SHARE_THAT_STILL_COUNTS_AS_WHOLE = 0.01

export function readPagePosition(
  scrolledFromLeft: number,
  { pageCount, pageWidth, isRightToLeft }: PagesPlace,
): number {
  if (pageWidth == 0) {
    return 0
  }

  const pagesFromLeft = scrolledFromLeft / pageWidth

  if (isRightToLeft) {
    return pageCount - 1 - pagesFromLeft
  }

  return pagesFromLeft
}

export function readScrollOfPage(
  page: number,
  { pageCount, pageWidth, isRightToLeft }: PagesPlace,
): number {
  if (isRightToLeft) {
    return (pageCount - 1 - page) * pageWidth
  }

  return page * pageWidth
}

export function choosePage({
  position,
  chosenPage,
  pageCount,
}: ChosenPageMoment): number {
  const distance = Math.abs(position - chosenPage)

  if (distance < SHARE_TO_CHOOSE_A_PAGE) {
    return chosenPage
  }

  const nearestPage = Math.round(position)
  const lastPage = pageCount - 1

  return Math.min(Math.max(nearestPage, 0), lastPage)
}

export function isOnWholePage(position: number): boolean {
  const distance = Math.abs(position - Math.round(position))

  return distance < SHARE_THAT_STILL_COUNTS_AS_WHOLE
}

// The selected page and the ones beside it are ready before a finger moves.
// Others are drawn when someone comes near them, and then stay as they were.
export function listPagesToOpen(
  selectedPage: number,
  pageCount: number,
): readonly number[] {
  const nearPages = [selectedPage - 1, selectedPage, selectedPage + 1]

  return nearPages.filter(function isRealPage(page) {
    return page >= 0 && page < pageCount
  })
}
