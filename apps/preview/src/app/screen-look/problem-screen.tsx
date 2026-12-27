import { DirectionProvider } from 'base-native/direction'
import { ProblemScreen, type ProblemWords } from 'base-native/problem-screen'
import { useLocalSearchParams } from 'expo-router'
import { useState } from 'react'

import copy from '@/copy/problem-screen.json'
import { exampleApp } from '@/docs/example-app'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'
import { pickMinutesFromNow } from '@/pages/problem-screen-preview'

installThemeColors()

const LOOK_INSETS = { top: 47, bottom: 20 }
const NO_INSETS = { top: 0, bottom: 0 }

export default function ProblemLookRoute() {
  const { state, phone } = useLocalSearchParams<{
    state?: string
    phone?: string
  }>()

  if (phone == '1') {
    return (
      <PhoneStage device="iphone">
        <ProblemLook insets={NO_INSETS} state={state} />
      </PhoneStage>
    )
  }

  return <ProblemLook insets={LOOK_INSETS} state={state} />
}

interface ProblemLookProps {
  state: string | undefined
  insets: { top: number; bottom: number }
}

function ProblemLook({ state, insets }: ProblemLookProps) {
  const [backAt] = useState(function pickBackAt() {
    return pickMinutesFromNow(40)
  })

  switch (state) {
    case 'update':
      return (
        <ProblemScreen
          insets={insets}
          kind="update"
          onGoBack={exampleApp.opensAnotherScreen}
          onUpdate={exampleApp.opensAnotherScreen}
        />
      )

    case 'maintenance':
      return (
        <ProblemScreen
          backAt={backAt}
          insets={insets}
          kind="maintenance"
          onRetry={exampleApp.saysNo({ message: copy.notReady })}
        />
      )

    case 'not-found':
      return (
        <ProblemScreen
          insets={insets}
          kind="not-found"
          onGoBack={exampleApp.opensAnotherScreen}
        />
      )

    case 'broken':
      return <BrokenLook insets={insets} />

    case 'german':
      return <BrokenLook insets={insets} words={copy.german} />

    case 'hebrew':
      return (
        <DirectionProvider direction="rtl">
          <BrokenLook insets={insets} words={copy.hebrew} />
        </DirectionProvider>
      )

    case 'back':
      return (
        <ProblemScreen
          insets={insets}
          kind="offline"
          onDone={exampleApp.opensAnotherScreen}
          onRetry={exampleApp.saysYes}
        />
      )

    default:
      return (
        <ProblemScreen
          insets={insets}
          kind="offline"
          onRetry={exampleApp.losesConnection}
        />
      )
  }
}

interface BrokenLookProps {
  insets: { top: number; bottom: number }
  words?: Partial<ProblemWords>
}

function BrokenLook({ insets, words }: BrokenLookProps) {
  return (
    <ProblemScreen
      insets={insets}
      kind="broken"
      reference={copy.reference}
      words={words}
      onGoBack={exampleApp.opensAnotherScreen}
      onReport={exampleApp.opensAnotherScreen}
      onRetry={exampleApp.losesConnection}
    />
  )
}
