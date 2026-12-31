// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    avatar: AvatarWords
  }
}

export interface AvatarWords {
  trial: string
  unpaid: string
  ended: string
  planOnTrial: (plan: string) => string
  planNotPaid: (plan: string) => string
  planEnded: (plan: string) => string
  planFromTeam: (plan: string) => string
}

export const englishAvatarWords = {
  // On the label of the person's own picture, in place of the plan. Keep them short.
  trial: 'Trial',
  unpaid: 'Unpaid',
  ended: 'Ended',
  // Only heard, with a screen reader, after the person's name.
  planOnTrial(plan: string) {
    return `${plan} trial`
  },
  planNotPaid(plan: string) {
    return `${plan}, payment failed`
  },
  planEnded(plan: string) {
    return `${plan}, ended`
  },
  planFromTeam(plan: string) {
    return `${plan}, paid by your team`
  },
}
