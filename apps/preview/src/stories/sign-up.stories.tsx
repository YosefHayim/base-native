import type { Meta, StoryObj } from '@storybook/react-native'
import { SignUp, type SignUpLayout } from 'base-native/sign-up'
import { expect } from 'storybook/test'

import copy from '@/copy/sign-up.json'

interface SignUpStoryProps {
  layout: SignUpLayout
}

function SignUpStory({ layout }: SignUpStoryProps) {
  return <SignUp layout={layout} words={copy} />
}

const meta = {
  title: 'New desk',
  component: SignUpStory,
  args: {
    layout: 'simple',
  },
} satisfies Meta<typeof SignUpStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openADesk({ canvas, userEvent }: PlayStep) {
  const hiddenLine = canvas.queryByText(copy.confirmation)

  await expect(hiddenLine).toBeNull()

  const nameField = canvas.getByRole('textbox', { name: copy.nameLabel })

  await userEvent.type(nameField, copy.sampleName)

  await expect(nameField).toHaveValue(copy.sampleName)

  const emailField = canvas.getByRole('textbox', { name: copy.emailLabel })

  await userEvent.type(emailField, copy.sampleEmail)

  await expect(emailField).toHaveValue(copy.sampleEmail)

  const createButton = canvas.getByRole('button', { name: copy.createLabel })

  await userEvent.click(createButton)

  const shownLine = canvas.getByText(copy.confirmation)

  await expect(shownLine).toBeVisible()
}

export const Simple: Story = {
  play: openADesk,
}

export const Header: Story = {
  args: {
    layout: 'header',
  },
}

export const ProgressPassword: Story = {
  args: {
    layout: 'progressPassword',
  },
}

export const SplitMockup: Story = {
  args: {
    layout: 'splitMockup',
  },
}

export const SplitImage: Story = {
  args: {
    layout: 'splitImage',
  },
}

export const SplitApp: Story = {
  args: {
    layout: 'splitApp',
  },
}

export const SplitQuote: Story = {
  args: {
    layout: 'splitQuote',
  },
}

export const Card: Story = {
  args: {
    layout: 'card',
  },
}

export const ProgressChoose: Story = {
  args: {
    layout: 'progressChoose',
  },
}

export const SplitMockupQuote: Story = {
  args: {
    layout: 'splitMockupQuote',
  },
}

export const SplitQuoteImage: Story = {
  args: {
    layout: 'splitQuoteImage',
  },
}

export const SplitArrow: Story = {
  args: {
    layout: 'splitArrow',
  },
}

export const SidebarProgress: Story = {
  args: {
    layout: 'sidebarProgress',
  },
}
