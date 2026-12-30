import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { ConfirmSlider } from 'touchmade/confirm-slider'
import { CreditCard } from 'touchmade/credit-card'
import { design } from 'touchmade/design'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from 'touchmade/input-otp'
import { RatingStars } from 'touchmade/rating-stars'
import { Slider } from 'touchmade/slider'
import { Switch } from 'touchmade/switch'

import words from './words.json'

const small = words.scene

// The smallest parts of the kit, shown large and alone.
export function LargeSwitch() {
  const [isOn, setIsOn] = useState(true)

  return (
    <View style={styles.plate}>
      <View style={styles.switch} testID="rows-inverse">
        <Switch
          checked={isOn}
          entrance="none"
          label={small.switchLabel}
          onCheckedChange={setIsOn}
        />
      </View>
    </View>
  )
}

export function LargeSlider() {
  return (
    <View style={styles.widePlate}>
      <View style={styles.slider} testID="rows-inverse">
        <Slider
          defaultValue={[28, 72]}
          entrance="none"
          label={small.sliderLabel}
        />
      </View>
    </View>
  )
}

export function People() {
  return (
    <View style={styles.people}>
      {small.people.map(function showPerson(person) {
        return (
          <View key={person} style={styles.person}>
            <Avatar blinks={true} entrance="none" name={person} size="xl" />
          </View>
        )
      })}
    </View>
  )
}

export function Stars() {
  const [stars, setStars] = useState(4)

  return (
    <View style={styles.stars}>
      <RatingStars entrance="none" value={stars} onValueChange={setStars} />
    </View>
  )
}

export function SlideToPay() {
  const [isPaid, setIsPaid] = useState(false)

  function pay() {
    setIsPaid(true)
  }

  return (
    <ConfirmSlider
      confirmed={isPaid}
      confirmedLabel={small.paid}
      entrance="none"
      label={small.pay}
      onConfirm={pay}
    />
  )
}

export function BareCard() {
  return (
    <CreditCard
      company={small.card.company}
      entrance="none"
      expiry={small.card.expiry}
      holder={small.card.holder}
      lastDigits={small.card.lastDigits}
      width={390}
    />
  )
}

export function SixDigits() {
  const [code, setCode] = useState(small.code)

  return (
    <InputOTP
      entrance="none"
      label={small.codeLabel}
      maxLength={6}
      value={code}
      onChangeText={setCode}
    >
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={3} />
        <InputOTPSlot index={4} />
        <InputOTPSlot index={5} />
      </InputOTPGroup>
    </InputOTP>
  )
}

const PLATE_CORNER = 40

const styles = StyleSheet.create({
  plate: {
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: PLATE_CORNER,
    borderCurve: 'continuous',
    backgroundColor: design.primary,
  },
  switch: {
    transform: [{ scale: 4.2 }],
  },
  widePlate: {
    height: 170,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: PLATE_CORNER,
    borderCurve: 'continuous',
    backgroundColor: design.primary,
  },
  slider: {
    width: 150,
    transform: [{ scale: 2 }],
  },
  // Not in the middle: while the page still arrives, each new face would push
  // the others aside.
  people: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  person: {
    width: 78,
    height: 84,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ scale: 1.05 }],
  },
  stars: {
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ scale: 1.7 }],
  },
})
