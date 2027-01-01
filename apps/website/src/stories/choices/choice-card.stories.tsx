import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'
import { ChoiceCardGroup } from 'touchmade/choice-card'
import { DirectionProvider } from 'touchmade/direction'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/choice-card.json'
import { ChoiceCardShowcase } from '@/examples/choices/choice-card-showcase'

const meta = {
  title: 'Choice card',
  component: ChoiceCardShowcase,
} satisfies Meta<typeof ChoiceCardShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function buildAPlan({ canvas, userEvent }: PlayStep) {
  await expect(
    canvas.getByText('€15', { selector: '[aria-live]' }),
  ).toBeTruthy()

  await userEvent.click(canvas.getByRole('radio', { name: /Open/ }))
  await userEvent.click(canvas.getByRole('checkbox', { name: /Travel/ }))
  await expect(canvas.getByText('€30')).toBeVisible()

  await userEvent.click(canvas.getByRole('checkbox', { name: /Travel/ }))
  await expect(
    canvas.getByText('€24', { selector: '[aria-live]' }),
  ).toBeVisible()
}

async function walkByArrows({ canvas, userEvent }: PlayStep) {
  const everyday = canvas.getByRole('radio', { name: /Everyday/ })

  everyday.focus()
  await userEvent.keyboard('{ArrowDown}')

  const open = canvas.getByRole('radio', { name: /Open/ })

  await expect(open).toBeChecked()
  await expect(open).toHaveFocus()

  await userEvent.keyboard('{ArrowDown}')
  await expect(canvas.getByRole('radio', { name: /Light/ })).toBeChecked()

  const travel = canvas.getByRole('checkbox', { name: /Travel/ })

  travel.focus()
  await userEvent.keyboard(' ')
  await expect(travel).toBeChecked()
}

function renderRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <ChoiceCardGroup
        choices={[
          {
            id: 'courier',
            title: copy.courierTitle,
            media: <Icon name="car" />,
          },
          { id: 'pickup', title: copy.pickupTitle, media: <Icon name="bag" /> },
        ]}
        label={copy.gridLabel}
        layout="grid"
      />
    </DirectionProvider>
  )
}

async function walkRightToLeft({ canvas, userEvent }: PlayStep) {
  const courier = canvas.getByRole('radio', { name: copy.courierTitle })
  const pickUp = canvas.getByRole('radio', { name: copy.pickupTitle })
  const [mark, picture] = courier.querySelectorAll('svg')

  courier.focus()
  await userEvent.keyboard('{ArrowLeft}')
  await expect(pickUp).toBeChecked()

  await userEvent.keyboard('{ArrowRight}')
  await expect(courier).toBeChecked()

  const pictureLeft = picture?.getBoundingClientRect().left ?? 0
  const markRight = mark?.getBoundingClientRect().right ?? 0

  await expect(markRight).toBeLessThan(pictureLeft)
}

export const RightToLeft: Story = {
  render: renderRightToLeft,
  play: walkRightToLeft,
}

export const BuildingAPlan: Story = {
  play: buildAPlan,
}

export const ByKeyboard: Story = {
  play: walkByArrows,
}

function renderClosedRoom() {
  return (
    <ChoiceCardGroup
      choices={[
        { id: 'garden', title: copy.gardenTitle },
        { id: 'attic', title: copy.atticTitle, disabled: true },
      ]}
      label={copy.gridLabel}
    />
  )
}

async function findClosedRoomShut({ canvas }: PlayStep) {
  const attic = canvas.getByRole('radio', { name: copy.atticTitle })

  await expect(attic).toHaveAttribute('aria-disabled', 'true')

  attic.click()

  await expect(attic).not.toBeChecked()
}

export const ClosedChoiceStaysClosed: Story = {
  render: renderClosedRoom,
  play: findClosedRoomShut,
}
