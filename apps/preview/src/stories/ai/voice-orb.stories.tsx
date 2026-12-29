import type { Meta, StoryObj } from '@storybook/react-native'

import copy from '@/copy/voice-orb.json'
import { VoiceOrbExamples } from '@/examples/ai/voice-orb-examples'
import { VoiceOrbShowcase } from '@/examples/ai/voice-orb-showcase'
import {
  listenAndRestByItself,
  stopsWithTheKeyboard,
  talkUntilTheFirstWords,
} from '@/stories/steps/talking-picture-steps'

const meta = {
  title: 'Voice orb',
  component: VoiceOrbShowcase,
} satisfies Meta<typeof VoiceOrbShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function hearTheFirstWords(step: PlayStep) {
  await talkUntilTheFirstWords(step, copy, 'Move dinner')
}

function showPreview() {
  return <VoiceOrbExamples />
}

export const WordsFollowTheVoice: Story = {
  play: hearTheFirstWords,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopsWithTheKeyboard(copy),
}

export const ListensWithoutTheApp: Story = {
  render: showPreview,
  play: listenAndRestByItself,
}
