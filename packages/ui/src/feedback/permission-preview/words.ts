// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    permissionPreview: PermissionPreviewWords
  }
}

export interface PermissionPreviewWords {
  sees: string
  neverSees: string
  approximate: string
  exact: string
  approximateCaption: string
  exactCaption: string
  inFrame: string
  outsideFrame: string
  othersHidden: (count: number) => string
  notificationsInADay: string
  continue: string
  notNow: string
  precision: string
}

export const englishPermissionPreviewWords = {
  sees: 'Sees',
  neverSees: 'Never sees',
  approximate: 'Approximate',
  exact: 'Exact',
  approximateCaption: 'The app sees this area, not where you stand in it.',
  exactCaption: 'The app sees the exact spot where you stand.',
  inFrame: 'In the frame: the app sees it',
  outsideFrame: 'Outside: it does not',
  othersHidden: function writeOthersHidden(count: number) {
    return `${count} others stay hidden`
  },
  notificationsInADay: 'notifications in a day',
  continue: 'Continue',
  notNow: 'Not now',
  // Only heard, with a screen reader.
  precision: 'How precise',
}
