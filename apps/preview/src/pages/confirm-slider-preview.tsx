import { Button } from 'base-native/button'
import {
  ConfirmSlider,
  type ConfirmSliderGesture,
  type ConfirmSliderVariant,
} from 'base-native/confirm-slider'
import { DirectionProvider } from 'base-native/direction'
import { theme } from 'base-native/theme'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/confirm-slider.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

export function ConfirmSliderPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.waysNote} title={copy.waysTitle}>
        <SampleCase api={copy.slideApi} name={copy.slideName} span="half">
          <RepeatableSlider
            confirmedLabel={copy.slideDone}
            detail={copy.slideDetail}
            label={copy.slideLabel}
            title={copy.slideTitle}
          />
        </SampleCase>

        <SampleCase api={copy.holdApi} name={copy.holdName} span="half">
          <RepeatableSlider
            confirmedLabel={copy.holdDone}
            detail={copy.holdDetail}
            label={copy.holdLabel}
            title={copy.holdTitle}
            variant="hold"
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.deleteNote} title={copy.deleteTitle}>
        <SampleCase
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
        </SampleCase>

        <SampleCase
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
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <SampleCase api={copy.errorApi} name={copy.errorName} span="half">
          <BookingSample />
        </SampleCase>

        <SampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <View style={looks.sample}>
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
        </SampleCase>

        <SampleCase api={copy.busyApi} name={copy.busyName} span="half">
          <ConfirmSlider
            busy={true}
            busyLabel={copy.busyLabel}
            confirmedLabel={copy.busyLabel}
            entrance="none"
            label={copy.busyLabel}
            onConfirm={doNothing}
          />
        </SampleCase>

        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <ConfirmSlider
            confirmedLabel={copy.disabledLabel}
            disabled={true}
            entrance="none"
            label={copy.disabledLabel}
            onConfirm={doNothing}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
    <View style={looks.sample}>
      <Text style={looks.title}>{title}</Text>

      <ConfirmSlider
        variant={color}
        confirmed={isConfirmed}
        confirmedLabel={confirmedLabel}
        entrance="none"
        label={label}
        onConfirm={markConfirmed}
        gesture={variant}
      />

      <View style={looks.below}>
        {isConfirmed && (
          <Button
            entrance="none"
            label={againLabel}
            onPress={startAgain}
            size="small"
            variant="ghost"
          />
        )}

        {isConfirmed == false && <Text style={looks.quiet}>{detail}</Text>}
      </View>
    </View>
  )
}

function BookingSample() {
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
    <View style={looks.sample}>
      <Text style={looks.title}>{copy.errorTitle}</Text>

      <ConfirmSlider
        busy={bookingStatus == 'sending'}
        busyLabel={copy.errorBusy}
        confirmed={bookingStatus == 'booked'}
        confirmedLabel={copy.errorDone}
        entrance="none"
        label={copy.errorLabel}
        onConfirm={book}
      />

      <View style={looks.below}>
        {bookingStatus == 'booked' && (
          <Button
            entrance="none"
            label={copy.again}
            onPress={startAgain}
            size="small"
            variant="ghost"
          />
        )}

        {bookingStatus == 'failed' && (
          <Text role="alert" style={[looks.quiet, looks.failed]}>
            {copy.errorFailed}
          </Text>
        )}

        {bookingStatus == 'ready' && (
          <Text style={looks.quiet}>{copy.errorReady}</Text>
        )}
      </View>
    </View>
  )
}

function doNothing() {}

const HOTEL_MILLISECONDS = 1400

const looks = StyleSheet.create({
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
    color: theme.foreground,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  quiet: {
    color: theme.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  failed: {
    color: theme.destructive,
  },
})
