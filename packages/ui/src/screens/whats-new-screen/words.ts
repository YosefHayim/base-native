import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

export interface WhatsNewWords extends Pick<SharedWords, 'close'> {
  title: string
  version: string
  open: string
  opened: string
  goOn: string
}

const englishWords = {
  title: "What's new",
  version: 'Version {version}',
  open: 'Show me',
  opened: 'Seen',
  goOn: 'Continue',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    whatsNewScreen: WhatsNewWords
  }
}

// The words of the screen and of each of its areas.
export function useWhatsNewWords(
  passedWords: Partial<WhatsNewWords> | undefined,
) {
  return useWords('whatsNewScreen', englishWords, passedWords)
}
