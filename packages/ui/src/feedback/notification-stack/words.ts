export interface NotificationStackWords {
  showLess: string
  clearAll: string
  remove: string
  countNotifications: (count: number) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    notificationStack: NotificationStackWords
  }
}

export const englishWords = {
  showLess: 'Show less',
  clearAll: 'Clear all',
  // Only heard, with a screen reader.
  remove: 'Remove',
  // How many are in the closed pile, which holds two or more.
  countNotifications(count: number) {
    return `${count} notifications`
  },
}
