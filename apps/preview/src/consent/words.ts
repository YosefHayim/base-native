const changeLine = 'You can change this any time under Cookie settings'

// The first line says who asks and for what, and nothing else. The switches
// explain more, and the privacy page explains the rest.
export const words = {
  banner: 'Cookies',
  question: 'May Touchmade keep a note to count visits and see what helps you?',
  settings: 'Cookie settings',
  no: 'No',
  ok: 'OK',
  close: 'Close',
  purposes: {
    visits: {
      title: 'Visits',
      line: 'Pages you open, the link you came from, your browser and device',
    },
    use: {
      title: 'What gets used',
      line: 'Copied commands, changed settings and searches that find nothing',
    },
  },
  save: 'Save this choice',
  change: 'You can change this any time',
  privacy: 'Privacy',
  answers: {
    no: { title: 'Fine, nothing is counted', line: changeLine },
    ok: { title: 'Thank you for helping us', line: changeLine },
    some: { title: 'Your choice is saved', line: changeLine },
  },
  supportQuestion: 'Want to help us keep building?',
  support: 'Support us',
  browserTitle: 'Your browser already said no',
  browserLine: 'It asks websites not to track you, so nothing is counted here',
}
