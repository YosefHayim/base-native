// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    dayAgenda: AgendaWords
  }
}

export interface AgendaWords {
  add: string
  end: string
  moveEarlier: string
  moveLater: string
  shorten: string
  lengthen: string
  keyboardHint: string
}

export const englishWords = {
  add: 'New event',
  // Only heard, with a screen reader.
  keyboardHint: 'The arrow keys move it. With Shift they change its length.',
  end: 'End',
  moveEarlier: 'Move earlier',
  moveLater: 'Move later',
  shorten: 'Make shorter',
  lengthen: 'Make longer',
}
