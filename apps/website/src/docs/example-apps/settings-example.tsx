import { useState } from 'react'
import { type SettingsRow, SettingsScreen } from 'touchmade/settings-screen'

import copy from '@/components/screens/settings-screen/words.json'

import { exampleApp } from './example-app'
import { noa } from './example-people'

interface SettingsExampleProps {
  // Keeps what was changed while another screen is open.
  settings: ReturnType<typeof useExampleSettings>
}

async function refuseSound() {
  return { message: copy.refused }
}

export function useExampleSettings() {
  const [appearance, setAppearance] = useState('phone')
  const [language, setLanguage] = useState('en')
  const [isFiringOn, setIsFiringOn] = useState(true)
  const [isSummaryOn, setIsSummaryOn] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [isFaceIdOn, setIsFaceIdOn] = useState(true)

  return {
    appearance,
    setAppearance,
    language,
    setLanguage,
    isFiringOn,
    setIsFiringOn,
    isSummaryOn,
    setIsSummaryOn,
    isVisible,
    setIsVisible,
    isFaceIdOn,
    setIsFaceIdOn,
  }
}

// The rows that change something right where they stand. An app adds its own.
export function listSettingRows(
  settings: ReturnType<typeof useExampleSettings>,
) {
  const look: SettingsRow[] = [
    {
      ...copy.appearance,
      kind: 'choice',
      id: 'appearance',
      icon: 'moon',
      chosenId: settings.appearance,
      onChoose: settings.setAppearance,
    },
    {
      ...copy.language,
      kind: 'choice',
      id: 'language',
      icon: 'globe',
      chosenId: settings.language,
      onChoose: settings.setLanguage,
    },
  ]

  const news: SettingsRow[] = [
    {
      ...copy.firing,
      kind: 'switch',
      id: 'firing',
      icon: 'flame',
      checked: settings.isFiringOn,
      onChange: settings.setIsFiringOn,
    },
    {
      ...copy.summary,
      kind: 'switch',
      id: 'summary',
      icon: 'mail',
      checked: settings.isSummaryOn,
      onChange: settings.setIsSummaryOn,
    },
    {
      ...copy.sound,
      kind: 'switch',
      id: 'sound',
      icon: 'volume',
      checked: false,
      onChange: refuseSound,
    },
  ]

  const privacy: SettingsRow[] = [
    {
      ...copy.visible,
      kind: 'switch',
      id: 'visible',
      icon: 'eye',
      checked: settings.isVisible,
      onChange: settings.setIsVisible,
    },
    {
      ...copy.faceId,
      kind: 'switch',
      id: 'face-id',
      icon: 'fingerprint',
      checked: settings.isFaceIdOn,
      onChange: settings.setIsFaceIdOn,
    },
  ]

  return { look, news, privacy }
}

// The settings of an app for potters. Everything on it can be changed.
export function SettingsExample({ settings }: SettingsExampleProps) {
  const { look, news, privacy } = listSettingRows(settings)

  return (
    <SettingsScreen
      groups={[
        { id: 'look', title: copy.groups.look, rows: look },
        {
          id: 'news',
          title: copy.groups.news,
          note: copy.groups.newsNote,
          rows: news,
        },
        { id: 'privacy', title: copy.groups.privacy, rows: privacy },
        {
          id: 'account',
          title: copy.groups.account,
          rows: [
            {
              ...copy.password,
              kind: 'link',
              id: 'password',
              icon: 'key',
              onPress: exampleApp.opensAnotherScreen,
            },
            { ...copy.storage, kind: 'value', id: 'storage', icon: 'cloud' },
            {
              kind: 'action',
              id: 'sign-out',
              title: copy.signOut,
              icon: 'log-out',
              onPress: exampleApp.opensAnotherScreen,
            },
            {
              kind: 'danger',
              id: 'delete-account',
              title: copy.deleteAccount,
              icon: 'delete',
              onPress: exampleApp.opensAnotherScreen,
            },
          ],
        },
      ]}
      person={{ ...copy.person, person: noa }}
      version={copy.version}
      onBack={exampleApp.opensAnotherScreen}
    />
  )
}
