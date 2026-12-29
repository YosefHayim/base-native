import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, within } from 'storybook/test'

import ButtonRoute from '@/app/(docs)/components/button'

import en from '@/en.json'
import {
  LONGEST_ARRIVAL,
  MADE_UP_PAGE,
  writeSupportPage,
} from '@/stories/steps/support-visit'
import { WebsiteWindow } from '@/stories/steps/website-window'

const meta = {
  title: 'Docs footer',
  component: WebsiteWindow,
  args: { height: 700, pages: { button: ButtonRoute } },
} satisfies Meta<typeof WebsiteWindow>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function findFooter({ canvas }: PlayStep) {
  const footer = await canvas.findByRole(
    'contentinfo',
    undefined,
    LONGEST_ARRIVAL,
  )

  return within(footer)
}

export const WithoutAnAddressNoLinkToSupport: Story = {
  beforeEach() {
    return writeSupportPage('')
  },
  async play(step) {
    const footer = await findFooter(step)

    await expect(
      footer.getByRole('link', { name: en.footerReleases }),
    ).toBeInTheDocument()
    await expect(
      footer.queryByRole('link', { name: en.footerSupport }),
    ).toBeNull()
  },
}

export const LinksToSupport: Story = {
  beforeEach() {
    return writeSupportPage(MADE_UP_PAGE)
  },
  async play(step) {
    const footer = await findFooter(step)
    const supportLink = footer.getByRole('link', { name: en.footerSupport })

    await expect(supportLink).toHaveAttribute('href', MADE_UP_PAGE)
  },
}
