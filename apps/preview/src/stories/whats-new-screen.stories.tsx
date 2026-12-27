import type { Meta, StoryObj } from '@storybook/react-native'
import { Dial } from 'base-native/dial'
import { WhatsNewScreen } from 'base-native/whats-new-screen'
import { expect, fn } from 'storybook/test'

import copy from '@/copy/whats-new-screen.json'

const openSharing = fn()

const meta = {
  title: "What's new screen",
  component: WhatsNewScreen,
  args: {
    version: copy.version,
    changes: [
      {
        ...copy.changes.heat,
        sign: 'flame',
        picture: (
          <Dial
            defaultValue={1240}
            label={copy.changes.heat.dialLabel}
            max={1300}
            min={600}
            size="sm"
            step={5}
          />
        ),
      },
      { ...copy.changes.share, sign: 'send', onTry: openSharing },
      { ...copy.changes.quiet, sign: 'moon' },
    ],
    onDone: fn(),
  },
} satisfies Meta<typeof WhatsNewScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function tryAChangeAndGoOn({ canvas, userEvent, args }: PlayStep) {
  const { title } = copy.changes.share

  openSharing.mockClear()

  await expect(canvas.getByText('Version 4.2')).toBeVisible()
  await userEvent.click(
    canvas.getByRole('button', { name: `Show me: ${title}` }),
  )
  await expect(openSharing).toHaveBeenCalledTimes(1)
  await expect(
    canvas.getByRole('button', { name: `Seen: ${title}` }),
  ).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Continue' }))
  await expect(args.onDone).toHaveBeenCalledTimes(1)
}

async function turnTheNewDial({ canvas, userEvent }: PlayStep) {
  const heat = canvas.getByRole('slider', {
    name: copy.changes.heat.dialLabel,
  })

  heat.focus()
  await userEvent.keyboard('{ArrowUp}')
  await expect(heat).toHaveAttribute('aria-valuenow', '1245')
}

export const LookingAround: Story = {
  play: tryAChangeAndGoOn,
}

export const TryingItRightThere: Story = {
  play: turnTheNewDial,
}
