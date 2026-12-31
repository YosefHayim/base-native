import type { ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import {
  ListOfChanges,
  type WhatsNewChange,
} from '../list-of-changes/list-of-changes'
import { ScreenButton } from '../screen-button'
import { ScreenFrame } from '../screen-frame'
import type { ScreenInsets } from '../screen-insets'
import { useWhatsNewWords, type WhatsNewWords } from './words'

export type { WhatsNewChange } from '../list-of-changes/list-of-changes'
export type { WhatsNewWords } from './words'

interface WhatsNewScreenProps {
  version: string
  changes: readonly WhatsNewChange[]
  onDone: () => void
  words?: Partial<WhatsNewWords>
  picture?: ReactNode
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onBack?: (() => void) | undefined
}

export function WhatsNewScreen({
  version,
  changes,
  onDone,
  words: passedWords,
  picture,
  insets,
  style,
  onBack,
}: WhatsNewScreenProps) {
  const words = useWhatsNewWords(passedWords)

  return (
    <ScreenFrame
      words={{ back: words.close }}
      backSign="close"
      footer={<ScreenButton label={words.goOn} onPress={onDone} />}
      insets={insets}
      line={words.version.replace('{version}', version)}
      picture={picture}
      style={style}
      title={words.title}
      onBack={onBack}
    >
      <ListOfChanges changes={changes} words={passedWords} />
    </ScreenFrame>
  )
}
