// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    profileHeader: ProfileHeaderWords
  }
}

export interface ProfileHeaderWords {
  stateAt: (state: string, step: number, stepCount: number) => string
  moreActions: string
  notChanged: string
}

export const englishWords = {
  // Only heard, with a screen reader.
  stateAt(state: string, step: number, stepCount: number) {
    return `${state}, step ${step} of ${stepCount}`
  },
  moreActions: 'More actions',
  // On the screen, when the app couldn't change the state.
  notChanged: 'Not changed, please try again',
}
