// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    activityFeed: ActivityFeedWords
  }
}

export interface ActivityFeedWords {
  earlier: (count: number) => string
  newChanges: (count: number) => string
  showLess: string
  unread: string
}

export const englishActivityFeedWords = {
  earlier(count: number) {
    return `${count} earlier`
  },
  newChanges(count: number) {
    return `${count} new`
  },
  showLess: 'Show less',
  // Only heard, with a screen reader.
  unread: 'New',
}
