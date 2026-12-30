import type { ApprovalWords } from './approval-card-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    approvalCard: ApprovalCardWords
  }
}

export interface ApprovalCardWords extends ApprovalWords {
  lowRisk: string
  mediumRisk: string
  highRisk: string
}

export const englishApprovalCardWords = {
  hold: 'Hold to approve',
  pressAgain: 'Press again',
  decline: 'Decline',
  approved: 'Approved',
  declined: 'Declined',
  expired: 'Expired',
  before: 'Before',
  after: 'After',
  lowRisk: 'Low risk',
  mediumRisk: 'Medium risk',
  highRisk: 'High risk',
  // Only heard, with a screen reader.
  hint: 'Press and hold to approve',
}
