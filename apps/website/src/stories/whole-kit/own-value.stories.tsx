import type { Meta, StoryObj } from '@storybook/react-native'
import { type ReactNode, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { DayRing } from 'touchmade/day-ring'
import { design } from 'touchmade/design'
import { ImageCropper } from 'touchmade/image-cropper'
import { useOwnValue } from 'touchmade/parts/use-own-value'
import { RadioTuner } from 'touchmade/radio-tuner'
import { TapeMeasure } from 'touchmade/tape-measure'
import { TaskToHour } from 'touchmade/task-to-hour'

import { waitForFirstLayout } from '@/stories/steps/wait'

const meta = {
  title: 'Own value',
  component: View,
} satisfies Meta<typeof View>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

interface AppProps {
  showControl: (isPassingValue: boolean) => ReactNode
}

interface CounterProps {
  value?: number
}

const tellApp = fn()

const STOP_PASSING = 'Stop passing the value'

// This app hears every change and never takes one. Later it stops passing the
// value, so what the control kept for itself comes to light.
function AppThatTakesNothing({ showControl }: AppProps) {
  const [isPassingValue, setIsPassingValue] = useState(true)

  function stopPassing() {
    setIsPassingValue(false)
  }

  return (
    <View style={styles.app}>
      {showControl(isPassingValue)}
      <Button label={STOP_PASSING} onPress={stopPassing} />
    </View>
  )
}

function Counter({ value }: CounterProps) {
  const [count, changeCount] = useOwnValue(value, 1, tellApp)

  function addOne() {
    changeCount(count + 1)
  }

  return <Button entrance="none" label={`Count ${count}`} onPress={addOne} />
}

function showCounter() {
  return (
    <AppThatTakesNothing
      showControl={function showPassedCount(isPassingValue) {
        return <Counter {...(isPassingValue && { value: 10 })} />
      }}
    />
  )
}

async function countsForItself({ canvas, userEvent }: PlayStep) {
  tellApp.mockClear()

  await userEvent.click(canvas.getByRole('button', { name: 'Count 10' }))
  await expect(tellApp).toHaveBeenCalledExactlyOnceWith(11)
  await expect(canvas.getByRole('button', { name: 'Count 10' })).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: STOP_PASSING }))
  await expect(canvas.getByRole('button', { name: 'Count 1' })).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Count 1' }))
  await expect(tellApp).toHaveBeenLastCalledWith(2)
  await expect(canvas.getByRole('button', { name: 'Count 2' })).toBeVisible()
}

function showTape() {
  return (
    <AppThatTakesNothing
      showControl={function showPassedLength(isPassingValue) {
        return (
          <TapeMeasure
            defaultValue={20}
            label="Length"
            onValueChange={tellApp}
            {...(isPassingValue && { value: 50 })}
          />
        )
      }}
    />
  )
}

function showRadio() {
  return (
    <AppThatTakesNothing
      showControl={function showPassedPlace(isPassingValue) {
        return (
          <RadioTuner
            defaultValue={20}
            label="Length"
            onValueChange={tellApp}
            {...(isPassingValue && { value: 50 })}
          />
        )
      }}
    />
  )
}

async function staysAtTheNumbers({ canvas, userEvent }: PlayStep) {
  const slider = canvas.getByRole('slider', { name: 'Length' })

  tellApp.mockClear()
  await waitForFirstLayout()

  slider.focus()
  await userEvent.keyboard('{ArrowRight}')
  await waitFor(function hasTold() {
    return expect(tellApp).toHaveBeenCalledExactlyOnceWith(51)
  })
  await waitFor(function showsTheAppAgain() {
    return expect(slider).toHaveAttribute('aria-valuenow', '50')
  })

  await userEvent.click(canvas.getByRole('button', { name: STOP_PASSING }))
  await waitFor(function showsItsOwn() {
    return expect(slider).toHaveAttribute('aria-valuenow', '20')
  })
}

function showRing() {
  return (
    <AppThatTakesNothing
      showControl={function showPassedNight(isPassingValue) {
        return (
          <DayRing
            defaultValue={{ start: 1320, end: 360 }}
            onValueChange={tellApp}
            words={{ from: 'Asleep', to: 'Awake' }}
            {...(isPassingValue && { value: { start: 1380, end: 420 } })}
          />
        )
      }}
    />
  )
}

async function staysAtTheHours({ canvas, userEvent }: PlayStep) {
  const awake = canvas.getByRole('slider', { name: 'Awake' })

  tellApp.mockClear()
  awake.focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect(tellApp).toHaveBeenCalledExactlyOnceWith({
    start: 1380,
    end: 425,
  })
  await expect(awake).toHaveAttribute('aria-valuenow', '420')

  await userEvent.click(canvas.getByRole('button', { name: STOP_PASSING }))
  await expect(awake).toHaveAttribute('aria-valuenow', '360')
}

const HALF_OF_THE_PHOTO = { x: 0.25, y: 0.25, width: 0.5, height: 0.5, turn: 0 }
const WHOLE_PHOTO = { x: 0, y: 0, width: 1, height: 1, turn: 0 }

function showCropper() {
  return (
    <AppThatTakesNothing
      showControl={function showPassedCrop(isPassingValue) {
        return (
          <ImageCropper
            defaultValue={WHOLE_PHOTO}
            onValueChange={tellApp}
            photoRatio={1}
            picture={<View style={styles.photo} />}
            {...(isPassingValue && { value: HALF_OF_THE_PHOTO })}
          />
        )
      }}
    />
  )
}

async function staysAtTheCrop({ canvas, userEvent }: PlayStep) {
  const zoom = canvas.getByRole('slider', { name: 'Closer' })
  const zoomOfTheApp = zoom.getAttribute('aria-valuenow')

  tellApp.mockClear()
  zoom.focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect(tellApp).toHaveBeenCalledOnce()
  await expect(zoom).toHaveAttribute('aria-valuenow', zoomOfTheApp)

  await userEvent.click(canvas.getByRole('button', { name: STOP_PASSING }))
  await expect(zoom).toHaveAttribute(
    'aria-valuenow',
    zoom.getAttribute('aria-valuemin'),
  )
}

const BANK = [{ id: 'bank', title: 'Bank', minutes: 30 }]

function showTasks() {
  return (
    <AppThatTakesNothing
      showControl={function showPassedTasks(isPassingValue) {
        return (
          <TaskToHour
            defaultTasks={BANK}
            onTaskChange={tellApp}
            {...(isPassingValue && { tasks: BANK })}
          />
        )
      }}
    />
  )
}

async function staysInTheList({ canvas, userEvent }: PlayStep) {
  tellApp.mockClear()

  const slip = await canvas.findByRole('button', { name: 'Bank, 30 min' })

  await waitFor(function isMeasured() {
    return expect(slip).toBeVisible()
  })

  slip.focus()
  await userEvent.keyboard('{Enter}')
  await canvas.findByRole('slider', { name: 'Pick an hour for Bank' })
  await userEvent.keyboard('{Enter}')
  await expect(tellApp).toHaveBeenCalledOnce()

  await userEvent.click(canvas.getByRole('button', { name: STOP_PASSING }))
  await expect(
    await canvas.findByRole('button', { name: 'Bank, 30 min' }),
  ).toBeVisible()
}

const styles = StyleSheet.create({
  app: {
    gap: 24,
    width: 340,
  },
  photo: {
    backgroundColor: design.mutedForeground,
    height: '100%',
    width: '100%',
  },
})

export const AnyControl: Story = { render: showCounter, play: countsForItself }

export const TapeMeasureKeepsNothing: Story = {
  render: showTape,
  play: staysAtTheNumbers,
}

export const RadioTunerKeepsNothing: Story = {
  render: showRadio,
  play: staysAtTheNumbers,
}

export const DayRingKeepsNothing: Story = {
  render: showRing,
  play: staysAtTheHours,
}

export const ImageCropperKeepsNothing: Story = {
  render: showCropper,
  play: staysAtTheCrop,
}

export const TaskToHourKeepsNothing: Story = {
  render: showTasks,
  play: staysInTheList,
}
