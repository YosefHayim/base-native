import type { Meta, StoryObj } from '@storybook/react-native'
import { type SettingsGroup, SettingsScreen } from 'base-native/settings-screen'
import { useState } from 'react'
import { expect, fn } from 'storybook/test'

import copy from '@/copy/settings-screen.json'

interface SettingsExampleProps {
  isRefused?: boolean
  onSignOut: () => void
}

function SettingsExample({
  isRefused = false,
  onSignOut,
}: SettingsExampleProps) {
  const [appearance, setAppearance] = useState('phone')
  const [language, setLanguage] = useState('en')
  const [isSummaryOn, setIsSummaryOn] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [isFaceIdOn, setIsFaceIdOn] = useState(true)

  function changeSummary(isOn: boolean) {
    if (isRefused) {
      return { message: copy.refused }
    }

    setIsSummaryOn(isOn)

    return undefined
  }

  const groups: SettingsGroup[] = [
    {
      id: 'look',
      title: copy.groups.look,
      rows: [
        {
          ...copy.appearance,
          kind: 'choice',
          id: 'appearance',
          chosenId: appearance,
          onChoose: setAppearance,
        },
        {
          ...copy.language,
          kind: 'choice',
          id: 'language',
          chosenId: language,
          onChoose: setLanguage,
        },
      ],
    },
    {
      id: 'privacy',
      title: copy.groups.privacy,
      rows: [
        {
          ...copy.summary,
          kind: 'switch',
          id: 'summary',
          checked: isSummaryOn,
          onChange: changeSummary,
        },
        {
          ...copy.visible,
          kind: 'switch',
          id: 'visible',
          checked: isVisible,
          onChange: setIsVisible,
        },
        {
          ...copy.faceId,
          kind: 'switch',
          id: 'face-id',
          checked: isFaceIdOn,
          onChange: setIsFaceIdOn,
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
          onPress: onSignOut,
        },
        { ...copy.storage, kind: 'value', id: 'storage' },
        {
          kind: 'action',
          id: 'sign-out',
          title: copy.signOut,
          onPress: onSignOut,
        },
        {
          kind: 'danger',
          id: 'delete-account',
          title: copy.deleteAccount,
          onPress: onSignOut,
        },
      ],
    },
  ]

  return (
    <SettingsScreen
      groups={groups}
      person={copy.person}
      version={copy.version}
    />
  )
}

const meta = {
  title: 'Settings screen',
  component: SettingsExample,
  args: { onSignOut: fn() },
} satisfies Meta<typeof SettingsExample>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function changeSettings({ canvas, userEvent, args }: PlayStep) {
  const summary = canvas.getByRole('switch', { name: copy.summary.title })

  await expect(summary).toHaveAttribute('aria-checked', 'false')
  await userEvent.click(summary)
  await expect(summary).toHaveAttribute('aria-checked', 'true')

  await userEvent.click(canvas.getByRole('button', { name: copy.signOut }))
  await expect(args.onSignOut).toHaveBeenCalledOnce()
}

async function searchForAChoice({ canvas, userEvent }: PlayStep) {
  const search = canvas.getByLabelText('Search settings')

  await userEvent.type(search, copy.searched)
  await expect(canvas.queryByText(copy.language.title)).toBeNull()

  const dark = canvas.getByRole('radio', { name: 'Dark' })

  await userEvent.click(dark)
  await expect(dark).toHaveAttribute('aria-checked', 'true')

  await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }))
  await expect(canvas.getByText(copy.language.title)).toBeVisible()
  await expect(canvas.queryByRole('radio', { name: 'Dark' })).toBeNull()
}

async function searchForNothing({ canvas, userEvent }: PlayStep) {
  await userEvent.type(
    canvas.getByLabelText('Search settings'),
    copy.searchedNothing,
  )
  await expect(
    canvas.getByText('Nothing here is called “unicorn”'),
  ).toBeVisible()
}

async function turnBackWhenRefused({ canvas, userEvent }: PlayStep) {
  const summary = canvas.getByRole('switch', { name: copy.summary.title })

  await userEvent.click(summary)
  await expect(await canvas.findByText(copy.refused)).toBeVisible()
  await expect(summary).toHaveAttribute('aria-checked', 'false')
}

export const Changing: Story = {
  play: changeSettings,
}

export const Searching: Story = {
  play: searchForAChoice,
}

export const NothingFound: Story = {
  play: searchForNothing,
}

export const Refused: Story = {
  args: { isRefused: true },
  play: turnBackWhenRefused,
}
