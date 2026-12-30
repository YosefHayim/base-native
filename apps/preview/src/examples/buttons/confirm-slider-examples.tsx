import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import {
  ConfirmSlider,
  type ConfirmSliderGesture,
  type ConfirmSliderVariant,
} from 'touchmade/confirm-slider'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/confirm-slider.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface RepeatableSliderProps {
  label: string
  confirmedLabel: string
  variant?: ConfirmSliderGesture
  color?: ConfirmSliderVariant
  againLabel?: string
  title: string
  detail: string
}

type BookingStatus = 'ready' | 'sending' | 'failed' | 'booked'

export function ConfirmSliderExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.waysNote} title={copy.waysTitle}>
        <ExampleCase api={copy.slideApi} name={copy.slideName} span="half">
          <RepeatableSlider
            confirmedLabel={copy.slideDone}
            detail={copy.slideDetail}
            label={copy.slideLabel}
            title={copy.slideTitle}
          />
        </ExampleCase>

        <ExampleCase api={copy.holdApi} name={copy.holdName} span="half">
          <RepeatableSlider
            confirmedLabel={copy.holdDone}
            detail={copy.holdDetail}
            label={copy.holdLabel}
            title={copy.holdTitle}
            variant="hold"
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.deleteNote} title={copy.deleteTitle}>
        <ExampleCase
          api={copy.deleteHoldApi}
          name={copy.deleteHoldName}
          span="half"
        >
          <RepeatableSlider
            color="destructive"
            confirmedLabel={copy.albumDone}
            detail={copy.albumDetail}
            label={copy.albumLabel}
            title={copy.albumTitle}
            variant="hold"
          />
        </ExampleCase>

        <ExampleCase
          api={copy.deleteSlideApi}
          name={copy.deleteSlideName}
          span="half"
        >
          <RepeatableSlider
            color="destructive"
            confirmedLabel={copy.accountDone}
            detail={copy.accountDetail}
            label={copy.accountLabel}
            title={copy.accountTitle}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <ExampleCase api={copy.errorApi} name={copy.errorName} span="half">
          <BookingExample />
        </ExampleCase>

        <ExampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <View style={styles.sample}>
            <DirectionProvider direction="rtl" entrance="none">
              <RepeatableSlider
                againLabel={copy.againRightToLeft}
                confirmedLabel={copy.rtlDone}
                detail={copy.rtlDetail}
                label={copy.rtlLabel}
                title={copy.rtlTitle}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.busyApi} name={copy.busyName} span="half">
          <ConfirmSlider
            busy={true}
            busyLabel={copy.busyLabel}
            confirmedLabel={copy.busyLabel}
            entrance="none"
            label={copy.busyLabel}
            onConfirm={doNothing}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <ConfirmSlider
            confirmedLabel={copy.disabledLabel}
            disabled={true}
            entrance="none"
            label={copy.disabledLabel}
            onConfirm={doNothing}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function RepeatableSlider({
  label,
  confirmedLabel,
  variant = 'slide',
  color = 'primary',
  againLabel = copy.again,
  title,
  detail,
}: RepeatableSliderProps) {
  const [isConfirmed, setIsConfirmed] = useState(false)

  function markConfirmed() {
    setIsConfirmed(true)
  }

  function startAgain() {
    setIsConfirmed(false)
  }

  return (
    <View style={styles.sample}>
      <Text style={styles.title}>{title}</Text>

      <ConfirmSlider
        variant={color}
        confirmed={isConfirmed}
        confirmedLabel={confirmedLabel}
        entrance="none"
        label={label}
        onConfirm={markConfirmed}
        gesture={variant}
      />

      <View style={styles.below}>
        {isConfirmed && (
          <Button
            entrance="none"
            label={againLabel}
            onPress={startAgain}
            size="sm"
            variant="ghost"
          />
        )}

        {isConfirmed == false && <Text style={styles.quiet}>{detail}</Text>}
      </View>
    </View>
  )
}

function BookingExample() {
  const [bookingStatus, setBookingStatus] = useState<BookingStatus>('ready')
  const [tryCount, setTryCount] = useState(0)

  useEffect(
    function waitForHotel() {
      if (bookingStatus != 'sending') {
        return
      }

      const hotelAnswer = setTimeout(function readAnswer() {
        if (tryCount == 1) {
          setBookingStatus('failed')
          return
        }

        setBookingStatus('booked')
        setTryCount(0)
      }, HOTEL_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(hotelAnswer)
      }
    },
    [bookingStatus, tryCount],
  )

  function book() {
    setTryCount(tryCount + 1)
    setBookingStatus('sending')
  }

  function startAgain() {
    setBookingStatus('ready')
  }

  return (
    <View style={styles.sample}>
      <Text style={styles.title}>{copy.errorTitle}</Text>

      <ConfirmSlider
        busy={bookingStatus == 'sending'}
        busyLabel={copy.errorBusy}
        confirmed={bookingStatus == 'booked'}
        confirmedLabel={copy.errorDone}
        entrance="none"
        label={copy.errorLabel}
        onConfirm={book}
      />

      <View style={styles.below}>
        {bookingStatus == 'booked' && (
          <Button
            entrance="none"
            label={copy.again}
            onPress={startAgain}
            size="sm"
            variant="ghost"
          />
        )}

        {bookingStatus == 'failed' && (
          <Text role="alert" style={[styles.quiet, styles.failed]}>
            {copy.errorFailed}
          </Text>
        )}

        {bookingStatus == 'ready' && (
          <Text style={styles.quiet}>{copy.errorReady}</Text>
        )}
      </View>
    </View>
  )
}

function doNothing() {}

const HOTEL_MILLISECONDS = 1400

const styles = StyleSheet.create({
  sample: {
    width: '100%',
    gap: 12,
  },
  below: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  failed: {
    color: design.destructiveInk,
  },
})
