import { useState } from 'react'
import type { ScreenInsets } from 'touchmade/screen-frame'
import {
  type SettingsGroup,
  type SettingsPerson,
  SettingsScreen,
  type SettingsWords,
} from 'touchmade/settings-screen'

import copy from '@/copy/settings-screen.json'

import { exampleApp } from './example-app'
import { noa } from './example-people'

interface SettingsExampleProps {
  // Keeps what was changed while another screen is open.
  settings: ReturnType<typeof useExampleSettings>
  person?: SettingsPerson
  words?: Partial<SettingsWords>
  insets?: ScreenInsets
  onPassword?: () => void
  onSignOut?: () => void
  onDelete?: () => void
  onBack?: () => void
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

// The settings of an app for potters. Everything on it can be changed.
export function SettingsExample({
  settings,
  person = { ...copy.person, person: noa },
  words = {},
  insets = { top: 0, bottom: 0 },
  onPassword = exampleApp.opensAnotherScreen,
  onSignOut = exampleApp.opensAnotherScreen,
  onDelete = exampleApp.opensAnotherScreen,
  onBack = exampleApp.opensAnotherScreen,
}: SettingsExampleProps) {
  const groups: SettingsGroup[] = [
    {
      id: 'look',
      title: copy.groups.look,
      rows: [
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
      ],
    },
    {
      id: 'news',
      title: copy.groups.news,
      note: copy.groups.newsNote,
      rows: [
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
      ],
    },
    {
      id: 'privacy',
      title: copy.groups.privacy,
      rows: [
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
      ],
    },
    {
      id: 'account',
      title: copy.groups.account,
      rows: [
        {
          ...copy.password,
          kind: 'link',
          id: 'password',
          icon: 'key',
          onPress: onPassword,
        },
        { ...copy.storage, kind: 'value', id: 'storage', icon: 'cloud' },
        {
          kind: 'action',
          id: 'sign-out',
          title: copy.signOut,
          icon: 'log-out',
          onPress: onSignOut,
        },
        {
          kind: 'danger',
          id: 'delete-account',
          title: copy.deleteAccount,
          icon: 'delete',
          onPress: onDelete,
        },
      ],
    },
  ]

  return (
    <SettingsScreen
      groups={groups}
      insets={insets}
      person={person}
      version={copy.version}
      words={words}
      onBack={onBack}
    />
  )
}
