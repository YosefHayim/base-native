import type { Meta, StoryObj } from '@storybook/react-native'
import {
  type PermissionKind,
  PermissionPreview,
} from 'base-native/permission-preview'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { expect } from 'storybook/test'

const FRIENDS = [{ id: 'fox', name: '🦊 Fox', use: 'At dinner' }]

interface AskingAppProps {
  firstKind?: PermissionKind
}

function AskingApp({ firstKind = 'location' }: AskingAppProps) {
  const [kind, setKind] = useState(firstKind)
  const [events, setEvents] = useState<string[]>([])

  function remember(event: string) {
    setEvents([...events, event])
  }

  return (
    <View>
      <PermissionPreview
        contacts={FRIENDS}
        kind={kind}
        onContinue={function rememberContinue() {
          remember(`continue-${kind}`)
        }}
        onPrecisionChange={remember}
        sees={['Your town']}
      />

      <Pressable
        accessibilityRole="button"
        onPress={function askForTheCamera() {
          setKind('camera')
        }}
      >
        <Text>Ask for the camera</Text>
      </Pressable>
      <Text>{`Events: ${events.join(' ')}`}</Text>
    </View>
  )
}

const meta = {
  title: 'Permission preview/Answers',
  component: AskingApp,
} satisfies Meta<typeof AskingApp>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function chooseThePrecision({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', { name: 'Approximate' }))
  await userEvent.click(canvas.getByRole('radio', { name: 'Exact' }))
  await userEvent.click(canvas.getByRole('radio', { name: 'Exact' }))

  await expect(canvas.getByText('Events: exact')).toBeVisible()
}

async function answerEachPermission({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Continue' }))
  await expect(canvas.getByRole('button', { name: 'Not now' })).toBeDisabled()
  await userEvent.click(canvas.getByText('Ask for the camera'))

  await expect(canvas.queryByRole('radio')).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Continue' }))

  await expect(
    canvas.getByText('Events: continue-location continue-camera'),
  ).toBeVisible()
}

async function hearTheChange({ canvas, canvasElement, userEvent }: PlayStep) {
  const spoken = canvasElement.querySelector('[aria-live="polite"]')

  await expect(spoken).toHaveTextContent('')
  await userEvent.click(canvas.getByRole('radio', { name: 'Exact' }))

  await expect(spoken).toHaveTextContent(
    'The app sees the exact spot where you stand. Sees: Your town.',
  )
  await expect(spoken).not.toHaveTextContent('Never sees')
}

async function readTheFace({ canvas }: PlayStep) {
  await expect(canvas.getByText('🦊')).toBeVisible()
}

export const OnlyAnotherPrecisionIsAChange: Story = {
  play: chooseThePrecision,
}

export const EachPermissionIsAnsweredOnce: Story = {
  play: answerEachPermission,
}

export const OnlyFilledListsAreSpoken: Story = {
  play: hearTheChange,
}

export const AnEmojiNameKeepsItsFace: Story = {
  args: { firstKind: 'contacts' },
  play: readTheFace,
}
