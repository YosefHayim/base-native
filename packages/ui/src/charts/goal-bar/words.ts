export interface GoalBarWords {
  now: string
  goal: string
  left: string
  over: string
  earlier: string
  noGoal: string
  empty: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    goalBar: GoalBarWords
  }
}

export const englishWords = {
  now: 'Now',
  goal: 'Goal',
  left: 'To go',
  over: 'Over the goal',
  earlier: 'Earlier',
  noGoal: 'No goal yet',
  empty: 'No goals yet',
}
