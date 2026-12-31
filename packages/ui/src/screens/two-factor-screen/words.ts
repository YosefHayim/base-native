import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    twoFactorScreen: TwoFactorWords
  }
}

// Words in braces become the real account, number or time.
export interface TwoFactorWords
  extends Pick<SharedWords, 'back' | 'copied' | 'copy' | 'done' | 'tryAgain'> {
  title: string
  line: string
  passkey: string
  passkeyLine: string
  app: string
  appLine: string
  text: string
  textLine: string
  offline: string
  addTitle: string
  addLine: string
  place: string
  thisPhone: string
  otherDevice: string
  openApp: string
  scan: string
  // The spoken name of the square with the key.
  qrCode: string
  keyHere: string
  keyThere: string
  loadingKey: string
  added: string
  phoneTitle: string
  phoneLine: string
  phone: string
  phoneIncomplete: string
  sendCode: string
  appCodeTitle: string
  appCodeLine: string
  textCodeTitle: string
  textCodeLine: string
  code: string
  check: string
  codeIncomplete: string
  // After two wrong codes from an app.
  clock: string
  sendAgain: string
  sendAgainIn: string
  sentAgain: string
  otherPhone: string
  recoveryTitle: string
  recoveryLine: string
  recoveryCodes: string
  copyCodes: string
  saveCodes: string
  goOn: string
  notKept: string
  wroteDown: string
  doneTitle: string
  passkeyDone: string
  appDone: string
  textDone: string
  failed: string
}

export const englishTwoFactorScreenWords = {
  title: 'Add a second step',
  line: 'Then a stolen password is not enough to get into {account}.',
  passkey: 'Passkey',
  passkeyLine: 'Your face, your finger or your screen lock. The safest one.',
  app: 'Authenticator app',
  appLine: 'A new code every 30 seconds, even without a connection.',
  text: 'Text message',
  textLine: 'Easy, but a phone number can be taken over.',
  offline: "You're offline. Setting this up needs a connection.",
  addTitle: 'Add us to your app',
  addLine: 'Where is your authenticator app?',
  thisPhone: 'On this phone',
  otherDevice: 'On another device',
  openApp: 'Open my authenticator app',
  scan: 'Scan this with the app over there.',
  keyHere: 'Or copy this key and paste it into the app',
  keyThere: "Can't scan it? Type this key instead",
  added: "I've added it",
  phoneTitle: 'Where should the code go?',
  phoneLine: 'We use the number only for this.',
  phone: 'Phone number',
  phoneIncomplete: "The number isn't complete yet",
  sendCode: 'Send me a code',
  appCodeTitle: 'Type the code from your app',
  appCodeLine: 'It changes every 30 seconds. Take the one you see now.',
  textCodeTitle: 'Type the code',
  textCodeLine: 'We sent it to {phone}',
  code: 'Code',
  check: 'Turn it on',
  codeIncomplete: "The code isn't complete yet",
  clock:
    'Is the clock of your phone right? Set it to automatic, because the codes follow it.',
  sendAgain: 'Send a new code',
  sendAgainIn: 'New code in {time}',
  sentAgain: 'A new code is on its way',
  otherPhone: 'Use another number',
  recoveryTitle: 'Keep these codes',
  recoveryLine:
    "If you ever lose your phone, each one lets you in once. We can't show them again.",
  copyCodes: 'Copy all',
  saveCodes: 'Save as a file',
  goOn: 'Continue',
  notKept: "You haven't copied or saved them yet.",
  wroteDown: 'I wrote them down',
  doneTitle: 'Your second step is on',
  passkeyDone: 'On a new device we ask for your passkey.',
  appDone: 'On a new device we ask for a code from your app.',
  textDone: 'On a new device we send a code to {phone}.',
  failed: "That didn't go through. Check your connection and try again.",
  // Only heard, with a screen reader.
  place: 'Where your app is',
  qrCode: 'QR code with your key',
  loadingKey: 'Making your key',
  recoveryCodes: 'Recovery codes',
}

// The words of the screen and of each of its areas.
export function useTwoFactorWords(
  passedWords: Partial<TwoFactorWords> | undefined,
) {
  return useWords('twoFactorScreen', englishTwoFactorScreenWords, passedWords)
}
