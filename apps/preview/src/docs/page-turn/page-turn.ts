export const PAGE_TURN_ID = 'page-turn'

export interface AskedPage {
  pathname: string
  title: string | undefined
}

// The app on a phone changes its pages at once. The website has the movement, in
// page-turn.web.ts.
export function keepOldPage() {}

export function waitForPage(_page: AskedPage) {}

export function showPageIsLost(_page: AskedPage) {}

export function bringInNewPage(_page: AskedPage) {}
