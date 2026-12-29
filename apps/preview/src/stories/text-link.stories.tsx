import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn } from 'storybook/test'
import { Text } from 'touchmade/text'
import { TextLink } from 'touchmade/text-link'

import copy from '@/copy/text-link.json'

const meta = {
  title: 'Text link',
  component: TextLink,
  args: { children: copy.sampleLink, href: '/rules', onOpenInApp: fn() },
  render: function showInSentence(linkProps) {
    return (
      <Text>
        {copy.sampleBefore}
        <TextLink {...linkProps} />
        {copy.sampleAfter}
      </Text>
    )
  },
} satisfies Meta<typeof TextLink>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function goToAPage({ args, canvas, userEvent }: PlayStep) {
  const link = canvas.getByRole('link', { name: 'house rules' })

  await expect(link).toHaveAttribute('href', '/rules')

  await userEvent.click(link)
  await expect(args.onOpenInApp).toHaveBeenCalledWith('/rules')

  await userEvent.keyboard('{Enter}')
  await expect(args.onOpenInApp).toHaveBeenCalledTimes(2)
}

async function sayThatItLeaves({ canvas }: PlayStep) {
  const link = canvas.getByRole('link', {
    name: 'house rules, opens outside the app',
  })

  await expect(link).toHaveAttribute('target', '_blank')
  // The space never breaks, so the arrow is never alone on a line.
  await expect(link.textContent).toContain('house rules\u00A0↗')
}

async function stayPlainWords({ canvas }: PlayStep) {
  await expect(canvas.getByText('house rules')).toBeVisible()
  await expect(canvas.queryByRole('link')).toBeNull()
}

export const APageOpensInTheApp: Story = { play: goToAPage }

export const AnotherSiteSaysThatItLeaves: Story = {
  args: { href: 'https://example.com/rules' },
  play: sayThatItLeaves,
}

export const CodeIsNeverALink: Story = {
  args: { href: copy.refusedAddress },
  play: stayPlainWords,
}
