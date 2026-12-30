import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen } from 'storybook/test'
import { Button } from 'touchmade/button'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'

import copy from '@/copy/design-board.json'
import { DesignBoard } from '@/pages/flows/design-board'
import { findPlate } from '@/stories/steps/find-plate'

const meta = {
  title: 'Design provider',
  component: DesignBoard,
} satisfies Meta<typeof DesignBoard>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const driver = 'Noa Friedman'

async function changesEveryControlAtOnce({ canvas, userEvent }: PlayStep) {
  const save = canvas.getByRole('button', { name: copy.save })

  await userEvent.click(canvas.getByRole('button', { name: copy.blueBrand }))
  await userEvent.click(
    canvas.getByRole('button', { name: copy.squareCorners }),
  )
  await userEvent.click(canvas.getByRole('button', { name: copy.roomyDensity }))

  await expect(findPlate(save)).toHaveStyle({
    backgroundColor: 'rgb(37, 99, 235)',
    borderTopLeftRadius: '0px',
    height: '44px',
  })
}

async function keepsWhatWasTyped({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByPlaceholderText(copy.driverHint)

  await userEvent.type(field, driver)
  await userEvent.click(canvas.getByRole('button', { name: copy.wineBrand }))
  await userEvent.click(canvas.getByRole('button', { name: copy.darkMode }))

  await expect(field).toHaveValue(driver)
}

async function reachesWindowsOutsideThePage({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.blueBrand }))
  await userEvent.click(canvas.getByRole('button', { name: copy.darkMode }))
  await userEvent.click(canvas.getByRole('button', { name: copy.delete }))

  const keep = await screen.findByRole('button', { name: copy.dialogKeep })
  const title = await screen.findByText(copy.dialogTitle)

  await expect(findPlate(keep)).toHaveStyle({
    backgroundColor: 'rgb(37, 99, 235)',
  })
  await expect(title).toHaveStyle({ color: 'rgb(250, 250, 250)' })
}

const blueDesign = createDesign({ brand: '#2563eb' })
const wineDesign = createDesign({ brand: '#9f1239' })

function PartnerInsideShop() {
  return (
    <DesignProvider colorMode="light" design={blueDesign}>
      <Button label="Pay the shop" />
      <DesignProvider design={wineDesign}>
        <Button label="Pay the partner" />
      </DesignProvider>
    </DesignProvider>
  )
}

async function givesOnlyOnePartAnotherBrand({ canvas }: PlayStep) {
  const shopButton = canvas.getByRole('button', { name: 'Pay the shop' })
  const partnerButton = canvas.getByRole('button', { name: 'Pay the partner' })

  await expect(findPlate(shopButton)).toHaveStyle({
    backgroundColor: 'rgb(37, 99, 235)',
  })
  await expect(findPlate(partnerButton)).toHaveStyle({
    backgroundColor: 'rgb(159, 18, 57)',
  })
}

export const OnePartHasAnotherBrand: Story = {
  render: PartnerInsideShop,
  play: givesOnlyOnePartAnotherBrand,
}

export const ChangesAtOnce: Story = {
  play: changesEveryControlAtOnce,
}

export const KeepsTypedText: Story = {
  play: keepsWhatWasTyped,
}

export const ReachesOverlays: Story = {
  play: reachesWindowsOutsideThePage,
}
