export interface FlyingCommentsWords {
  pause: string
  goOn: string
  showList: string
  showFlying: string
  noComments: string
  comments: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    flyingComments: FlyingCommentsWords
  }
}

export const englishFlyingCommentsWords: FlyingCommentsWords = {
  pause: 'Pause',
  goOn: 'Go on',
  showList: 'Show as a list',
  // From the list back to the comments that fly over the picture.
  showFlying: 'Let them fly',
  noComments: 'No comments yet',
  // Only heard, with a screen reader: the name of the list.
  comments: 'Comments',
}
