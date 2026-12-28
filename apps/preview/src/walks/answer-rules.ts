import type { ReactionCount } from 'touchmade/reaction-picker'

import type { SentFile } from './file-rules'

export type SentKind = 'words' | 'photo' | 'voice' | 'file'

// A voice note gets another answer than a photo.
export function pickSentKind(files: readonly SentFile[]): SentKind {
  const [firstFile] = files

  if (firstFile == null) {
    return 'words'
  }

  if (firstFile.kind == 'voice') {
    return 'voice'
  }

  if (firstFile.kind == 'photo' || firstFile.kind == 'video') {
    return 'photo'
  }

  return 'file'
}

// One more from somebody else. What you gave stays yours.
export function addReactionOfOther(
  reactions: readonly ReactionCount[],
  emoji: string,
): ReactionCount[] {
  const isKnown = reactions.some(function isSame(reaction) {
    return reaction.emoji == emoji
  })

  if (isKnown == false) {
    return [...reactions, { emoji, count: 1 }]
  }

  return reactions.map(function addOne(reaction) {
    if (reaction.emoji == emoji) {
      return { ...reaction, count: reaction.count + 1 }
    }

    return reaction
  })
}
