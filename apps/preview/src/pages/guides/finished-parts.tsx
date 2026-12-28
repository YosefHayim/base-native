import { type PropsWithChildren, useState } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import { Button } from 'touchmade/button'
import { ChoiceCardGroup } from 'touchmade/choice-card'
import { DatePicker } from 'touchmade/date-picker'
import { useDesign } from 'touchmade/design-provider'
import { Text } from 'touchmade/text'
import { TextField } from 'touchmade/text-field'

import datePickerCopy from '@/copy/date-picker.json'
import copy from '@/copy/why.json'

const words = copy.drafts
const SERVER_MILLISECONDS = 700

const birthdayLabels = {
  ...datePickerCopy.labels,
  openCalendar: words.openCalendar,
  placeholder: words.pickDay,
}

const plans = [
  {
    id: 'yearly',
    title: words.yearly,
    description: words.yearlySaving,
    detail: words.yearlyPrice,
  },
  { id: 'monthly', title: words.monthly, detail: words.monthlyPrice },
]

function waitForServer() {
  return new Promise(function wait(finish) {
    setTimeout(finish, SERVER_MILLISECONDS)
  })
}

// The same three pieces as in the drafts, now from the kit.
export function FinishedBirthday() {
  return (
    <Sheet>
      <SheetLabel>{words.birthday}</SheetLabel>
      <DatePicker
        entrance="none"
        labels={birthdayLabels}
        maxDate={new Date()}
      />
    </Sheet>
  )
}

export function FinishedEmail() {
  const [email, setEmail] = useState('')
  const [answer, setAnswer] = useState(words.emailLine)
  const [isSending, setIsSending] = useState(false)

  async function sendCode() {
    const [name, domain = ''] = email.trim().split('@')

    if (name == '' || domain.includes('.') == false) {
      setAnswer(words.badEmail)
      return
    }

    setIsSending(true)
    await waitForServer()
    setIsSending(false)
    setAnswer(words.sent.replace('{email}', email.trim()))
  }

  return (
    <Sheet>
      <SheetLabel>{answer}</SheetLabel>
      <TextField
        entrance="none"
        kind="email"
        label={words.email}
        placeholder={words.emailExample}
        value={email}
        onChangeText={setEmail}
      />
      <Button
        entrance="none"
        label={words.sendCode}
        status={pickStatus(isSending)}
        onPress={sendCode}
      />
    </Sheet>
  )
}

export function FinishedPaywall() {
  const [chosenId, setChosenId] = useState('yearly')
  const [isBuying, setIsBuying] = useState(false)
  const [isPremium, setIsPremium] = useState(false)

  const chosenPlan = plans.find(function isChosen(plan) {
    return plan.id == chosenId
  })
  let label = words.subscribe.replace('{price}', chosenPlan?.detail ?? '')

  if (isPremium) {
    label = words.bought
  }

  async function subscribe() {
    setIsBuying(true)
    await waitForServer()
    setIsBuying(false)
    setIsPremium(true)
  }

  return (
    <Sheet style={looks.tall}>
      <ChoiceCardGroup
        choices={plans}
        label={words.plan}
        value={chosenId}
        onValueChange={setChosenId}
      />
      <Button
        entrance="none"
        label={label}
        status={pickStatus(isBuying)}
        onPress={subscribe}
      />
    </Sheet>
  )
}

function pickStatus(isWaiting: boolean) {
  if (isWaiting) {
    return 'loading'
  }

  return 'idle'
}

interface SheetProps {
  style?: ViewStyle
}

function Sheet({ style, children }: PropsWithChildren<SheetProps>) {
  const { background, border } = useDesign()

  return (
    <View
      style={[
        looks.sheet,
        { backgroundColor: background, borderColor: border },
        style,
      ]}
    >
      {children}
    </View>
  )
}

function SheetLabel({ children }: PropsWithChildren) {
  const { foreground } = useDesign()

  return <Text style={[looks.label, { color: foreground }]}>{children}</Text>
}

const looks = StyleSheet.create({
  sheet: {
    gap: 14,
    padding: 20,
    borderWidth: 1,
    borderRadius: 24,
    borderCurve: 'continuous',
  },
  tall: {
    flex: 1,
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 15,
    lineHeight: 22,
  },
})
