const english = {
  invitation: 'Support the library',
  title: 'You took {count} components for free',
  line: 'They stay free. If they save you time, you can buy us a coffee on GitHub Sponsors.',
  support: 'Buy us a coffee',
  close: 'Close',
  total: 'Total',
  coffee: '1 coffee for us',
  thanks: 'Thank you',
  coffeeJar: 'Coffee',
  coinHint: 'Press the button, or drop the coin in the jar.',
}

export type SupportWords = typeof english

const hebrew: SupportWords = {
  invitation: 'תמיכה בספרייה',
  title: 'לקחת {count} רכיבים בחינם',
  line: 'הם נשארים בחינם. אם הם חוסכים לך זמן, אפשר לקנות לנו קפה דרך GitHub Sponsors.',
  support: 'לקנות לנו קפה',
  close: 'לסגור',
  total: 'סך הכול',
  coffee: 'קפה אחד בשבילנו',
  thanks: 'תודה',
  coffeeJar: 'קפה',
  coinHint: 'לוחצים על הכפתור, או מפילים את המטבע לצנצנת.',
}

export const supportWords = { ltr: english, rtl: hebrew }
