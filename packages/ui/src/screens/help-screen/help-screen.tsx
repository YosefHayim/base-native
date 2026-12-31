import { type ReactNode, useState } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import { ContactFooter } from '../contact-footer'
import { HelpQuestions } from '../help-questions/help-questions'
import { NOTHING_TRIED } from '../help-questions/parts'
import { findQuestions, type HelpQuestion } from '../help-search'
import { HelpSearchField } from '../help-search-field/help-search-field'
import { ScreenFrame } from '../screen-frame'
import { NO_INSETS, type ScreenInsets } from '../screen-insets'
import { type HelpWords, useHelpWords } from './words'

export type { HelpQuestion } from '../help-search'
export type { HelpWords } from './words'

// Everything this person already tried.
export interface HelpTried {
  search: string
  readIds: string[]
  // The answers that got a No.
  unhelpfulIds: string[]
}

interface HelpScreenProps {
  questions: readonly HelpQuestion[]
  defaultSearch?: string
  words?: Partial<HelpWords>
  picture?: ReactNode
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onContact?: ((tried: HelpTried) => void) | undefined
  onRate?: ((questionId: string, didHelp: boolean) => void) | undefined
  onBack?: (() => void) | undefined
}

export function HelpScreen({
  questions,
  defaultSearch = '',
  words: passedWords,
  picture,
  insets = NO_INSETS,
  style,
  onContact,
  onRate,
  onBack,
}: HelpScreenProps) {
  const words = useHelpWords(passedWords)
  const [typed, setTyped] = useState(defaultSearch)
  const [tried, setTried] = useState(NOTHING_TRIED)

  const search = typed.trim()
  const isNothingFound =
    search != '' && findQuestions(questions, search).length == 0

  let searchToPassOn = tried.usedSearch

  if (search != '') {
    searchToPassOn = search
  }

  function contact() {
    const { readIds, unhelpfulIds } = tried

    onContact?.({ search: searchToPassOn, readIds, unhelpfulIds })
  }

  let footer: ReactNode = null

  if (onContact != null) {
    footer = (
      <ContactFooter
        main={isNothingFound || tried.unhelpfulIds.length > 0}
        readCount={tried.readIds.length}
        search={searchToPassOn}
        words={passedWords}
        onPress={contact}
      />
    )
  }

  // Each line below is one area. To take an area out, delete it.
  return (
    <ScreenFrame
      words={{ back: words.back }}
      footer={footer}
      insets={insets}
      picture={picture}
      style={style}
      title={words.title}
      onBack={onBack}
    >
      <HelpSearchField
        words={passedWords}
        typed={typed}
        onChangeText={setTyped}
      />

      <HelpQuestions
        questions={questions}
        search={search}
        words={passedWords}
        onRate={onRate}
        onTriedChange={setTried}
      />
    </ScreenFrame>
  )
}
