import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    inviteScreen: InviteWords
  }
}

export interface InviteWords extends Pick<SharedWords, 'back' | 'copied'> {
  title: string
  line: string
  // Takes the place of the line once somebody came.
  joinedLine: (names: readonly string[]) => string
  link: string
  code: string
  copyLink: string
  copyCode: string
  share: string
  friends: string
  waiting: string
  joined: string
  failed: string
}

export const englishInviteScreenWords = {
  title: 'Invite your friends',
  line: 'Send them your link. They’ll land right next to you.',
  joinedLine: function writeWhoCame(names: readonly string[]) {
    const [firstName, secondName, thirdName] = names
    const otherCount = names.length - 2

    if (secondName == null) {
      return `${firstName} is here because of you.`
    }

    if (thirdName == null) {
      return `${firstName} and ${secondName} are here because of you.`
    }

    if (otherCount == 1) {
      return `${firstName}, ${secondName} and ${thirdName} are here because of you.`
    }

    return `${firstName}, ${secondName} and ${otherCount} more are here because of you.`
  },
  link: 'Your link',
  code: 'Or say the code',
  share: 'Share my link',
  friends: 'Friends you invited',
  waiting: 'Not here yet',
  joined: 'Joined',
  failed: 'We couldn’t share it. Copy the link instead.',
  // Only heard, with a screen reader.
  copyLink: 'Copy the link',
  copyCode: 'Copy the code',
}

// The words of the screen and of each of its areas.
export function useInviteWords(passedWords: Partial<InviteWords> | undefined) {
  return useWords('inviteScreen', englishInviteScreenWords, passedWords)
}
