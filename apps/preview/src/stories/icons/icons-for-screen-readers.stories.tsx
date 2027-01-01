import type { Meta, StoryObj } from '@storybook/react-native'
import { Image, StyleSheet, View } from 'react-native'
import { Circle, Svg } from 'react-native-svg'
import { expect } from 'storybook/test'
import { BrandIcon } from 'touchmade/brand-icon'
import { Button } from 'touchmade/button'
import { FileIcon } from 'touchmade/file-icon'
import { Flag } from 'touchmade/flag'
import { Icon } from 'touchmade/icon'

import { movingIcons } from '@/examples/icons/moving-icon-list'
import { films } from '@/sound/films'

const look = { size: 24 }

function IconsWithoutALabel() {
  return (
    <View style={styles.row}>
      <Icon name="bell" />
      <BrandIcon name="github" />
      <FileIcon kind="pdf" />
      <Flag code="NL" />
      {movingIcons.map(function showMovingIcon({ draw, name }) {
        return (
          <View key={name}>{draw({ isChanged: false, look, presses: 0 })}</View>
        )
      })}
    </View>
  )
}

// What an app draws itself, or takes from another package.
function IconOfTheApp() {
  return (
    <Svg height={16} viewBox="0 0 16 16" width={16}>
      <Circle cx={8} cy={8} r={6} />
    </Svg>
  )
}

function ButtonsWithIcons() {
  return (
    <View style={styles.row}>
      <Button entrance="none" icon={<Icon name="bell" />} label="Remind me" />
      <Button entrance="none" icon={<IconOfTheApp />} label="Record" />
      <Button
        entrance="none"
        icon={<IconOfTheApp />}
        label="Stop"
        size="icon"
      />
      <Button
        disabled
        entrance="none"
        icon={<IconOfTheApp />}
        label="Pause"
        variant="outline"
      />
      {movingIcons.map(function showMovingIcon({ draw, name }) {
        return (
          <Button
            entrance="none"
            icon={draw({ isChanged: false, look, presses: 0 })}
            key={name}
            label={name}
          />
        )
      })}
    </View>
  )
}

function IconWithALabel() {
  return (
    <View aria-label="Ringing" role="img">
      <Icon name="bell" />
    </View>
  )
}

function ButtonWithALabelledIcon() {
  return (
    <Button
      entrance="none"
      icon={
        <View aria-label="Verified" role="img">
          <IconOfTheApp />
        </View>
      }
      label="Maya"
    />
  )
}

function ButtonWithADescribedPicture() {
  return (
    <Button
      entrance="none"
      icon={
        <Image
          alt="Verified"
          source={{ uri: films.marble.posterAddress }}
          style={styles.picture}
        />
      }
      label="Maya"
    />
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  picture: {
    width: 16,
    height: 16,
  },
})

const meta = {
  title: 'Icons for screen readers',
  component: IconsWithoutALabel,
} satisfies Meta<typeof IconsWithoutALabel>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function isReadAloud(drawing: SVGElement) {
  return drawing.closest('[aria-hidden="true"]') == null
}

async function passesOverEveryIcon({ canvasElement }: PlayStep) {
  const drawings = [...canvasElement.querySelectorAll('svg')]
  const readDrawings = drawings.filter(isReadAloud)

  await expect(drawings.length).toBeGreaterThan(movingIcons.length)
  await expect(readDrawings).toEqual([])
}

async function readsOnlyTheLabel({ canvas, canvasElement }: PlayStep) {
  const drawings = [...canvasElement.querySelectorAll('svg')]

  await expect(canvas.getByRole('img', { name: 'Ringing' })).toBeVisible()
  await expect(drawings.filter(isReadAloud)).toEqual([])
}

async function readsTheLabelWithTheWords({ canvas }: PlayStep) {
  const button = canvas.getByRole('button', { name: 'Verified Maya' })

  await expect(button).toBeVisible()
}

export const IconsWithoutALabelArePassedOver: Story = {
  play: passesOverEveryIcon,
}

export const IconsInAButtonArePassedOver: Story = {
  render: ButtonsWithIcons,
  play: passesOverEveryIcon,
}

export const AnIconWithALabelIsReadOnce: Story = {
  render: IconWithALabel,
  play: readsOnlyTheLabel,
}

export const ALabelledIconIsPartOfTheNameOfItsButton: Story = {
  render: ButtonWithALabelledIcon,
  play: readsTheLabelWithTheWords,
}

export const APictureWithAltIsPartOfTheNameOfItsButton: Story = {
  render: ButtonWithADescribedPicture,
  play: readsTheLabelWithTheWords,
}
