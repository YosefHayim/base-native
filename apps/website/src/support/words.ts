const english = {
  invitation: 'Support the library',
  title: 'You took {count} components for free',
  line: 'They stay free. If they save you time, you can buy us a coffee on GitHub Sponsors.',
  support: 'Buy us a coffee',
  close: 'Close',
}

export type SupportWords = typeof english

const hebrew: SupportWords = {
  invitation: 'תמיכה בספרייה',
  title: 'לקחת {count} רכיבים בחינם',
  line: 'הם נשארים בחינם. אם הם חוסכים לך זמן, אפשר לקנות לנו קפה דרך GitHub Sponsors.',
  support: 'לקנות לנו קפה',
  close: 'לסגור',
}

export const supportWords = { ltr: english, rtl: hebrew }
