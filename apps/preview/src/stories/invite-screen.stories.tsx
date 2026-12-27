import type { Meta, StoryObj } from '@storybook/react-native'
import { InviteScreen } from 'base-native/invite-screen'
import { expect, fn } from 'storybook/test'

import copy from '@/copy/invite-screen.json'

const meta: Meta<typeof InviteScreen> = {
  title: 'Invite screen',
  component: InviteScreen,
  args: {
    code: copy.code,
    friends: copy.friends,
    link: copy.link,
    person: { name: copy.person },
    onBack: fn(),
    onCopy: fn(),
    onShare: fn(async function share() {}),
  },
}

export default meta

type Story = StoryObj<typeof InviteScreen>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function loseConnection() {
  throw new Error('Nothing to share with')
}

async function shareLink({ args, canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Share my link' }))
  await expect(args.onShare).toHaveBeenCalledTimes(1)
}

async function nameWhoCame({ canvas }: PlayStep) {
  const [line] = canvas.getAllByText(
    'Ida Berg and Omar Haddad are here because of you.',
  )

  await expect(line).toBeVisible()
  await expect(canvas.getByText('Not here yet')).toBeVisible()
}

async function startWithNobody({ canvas }: PlayStep) {
  await expect(canvas.queryByText('Friends you invited')).toBeNull()
  await expect(canvas.queryByText('Or say the code')).toBeNull()
  await expect(canvas.getByText(copy.link)).toBeVisible()
}

async function pointToTheLink({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Share my link' }))
  await canvas.findByText('We couldn’t share it. Copy the link instead.')
}

export const Share: Story = { play: shareLink }

export const FriendsCame: Story = { play: nameWhoCame }

export const NobodyYet: Story = {
  args: { friends: [], code: undefined },
  play: startWithNobody,
}

export const CannotShare: Story = {
  args: { onShare: fn(loseConnection) },
  play: pointToTheLink,
}
