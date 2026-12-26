import type { Meta, StoryObj } from '@storybook/react-native'
import { MobileAppStoreButton } from 'base-native/mobile-app-store-buttons'
import { expect } from 'storybook/test'

import copy from '@/copy/mobile-app-store-buttons.json'
import { MobileAppStoreButtonsPreview } from '@/pages/mobile-app-store-buttons-preview'
import { MobileAppStoreButtonsShowcase } from '@/pages/mobile-app-store-buttons-showcase'

const meta = {
  title: 'Mobile app store buttons',
  component: MobileAppStoreButtonsPreview,
} satisfies Meta<typeof MobileAppStoreButtonsPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const APP_STORE_LINK = {
  name: `${copy.appleStoreEyebrow} ${copy.appleStoreName}`,
}
const GOOGLE_PLAY_LINK = {
  name: `${copy.googlePlayEyebrow} ${copy.googlePlayName}`,
}

function showFerryPage() {
  return <MobileAppStoreButtonsShowcase />
}

function showPictureOnly() {
  return (
    <MobileAppStoreButton
      entrance="none"
      eyebrow={copy.appleStoreEyebrow}
      store="apple-app-store"
      storeName={copy.appleStoreName}
    />
  )
}

async function openTheAppStoreWithTheMouse({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('link', APP_STORE_LINK))

  await expect(
    canvas.getByText(`${copy.showcaseOpening} ${copy.appleStoreName}`),
  ).toBeVisible()
}

async function openGooglePlayWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  await userEvent.tab()
  await userEvent.tab()
  await expect(canvas.getByRole('link', GOOGLE_PLAY_LINK)).toHaveFocus()

  await userEvent.keyboard('{Enter}')

  await expect(
    canvas.getByText(`${copy.showcaseOpening} ${copy.googlePlayName}`),
  ).toBeVisible()
}

async function offersNothingToPress({ canvas }: PlayStep) {
  await expect(canvas.getByLabelText(APP_STORE_LINK.name)).toBeVisible()
  await expect(canvas.queryByRole('link')).toBeNull()
}

export const AllStores: Story = {}

export const PressedWithTheMouse: Story = {
  render: showFerryPage,
  play: openTheAppStoreWithTheMouse,
}

export const PressedWithTheKeyboard: Story = {
  render: showFerryPage,
  play: openGooglePlayWithTheKeyboard,
}

export const WithoutAPageToOpen: Story = {
  render: showPictureOnly,
  play: offersNothingToPress,
}
