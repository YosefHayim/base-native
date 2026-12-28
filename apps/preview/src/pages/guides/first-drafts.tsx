import { type ChangeEvent, createElement, useState } from 'react'
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'

import copy from '@/copy/why.json'

const words = copy.drafts

// The three drafts as the assistant wrote them on December 28, 2026, with its
// sizes, colors and waiting times. Only the code style is ours, and the pieces
// are taken out of their screens.
const DRAFT_BLUE = 'rgb(0, 122, 255)'
const DRAFT_TEXT = 'rgb(28, 28, 30)'
const DRAFT_LABEL = '#000'
const DRAFT_PAGE = 'rgb(242, 242, 242)'
const DRAFT_CARD = '#fff'
const DRAFT_BORDER = 'rgb(216, 216, 216)'
const DRAFT_FIELD_BORDER = '#ccc'
const DRAFT_PLACEHOLDER = '#8e8e93'
const SERVER_MILLISECONDS = 700

function waitForServer() {
  return new Promise(function wait(finish) {
    setTimeout(finish, SERVER_MILLISECONDS)
  })
}

export function BirthdayDraft() {
  const [birthday, setBirthday] = useState('')

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setBirthday(event.target.value)
  }

  return (
    <View style={looks.birthday}>
      <Text style={looks.birthdayLabel}>{words.birthday}</Text>
      {Platform.OS == 'web' &&
        createElement('input', {
          type: 'date',
          'aria-label': words.birthday,
          min: '1900-01-01',
          value: birthday,
          onChange: handleChange,
          style: {
            // The draft's page is always light, also inside a dark one.
            colorScheme: 'light',
            height: 48,
            padding: '0 12px',
            border: `1px solid ${DRAFT_FIELD_BORDER}`,
            borderRadius: 8,
            fontSize: 16,
          },
        })}
    </View>
  )
}

export function EmailDraft() {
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
    <View style={looks.signUp}>
      <Text style={looks.message}>{answer}</Text>
      <TextInput
        accessibilityLabel={words.email}
        autoCapitalize="none"
        autoComplete="off"
        keyboardType="email-address"
        placeholder={words.emailExample}
        placeholderTextColor={DRAFT_PLACEHOLDER}
        style={looks.emailField}
        value={email}
        onChangeText={setEmail}
        onSubmitEditing={sendCode}
      />
      <DraftButton
        corners={12}
        isBusy={isSending}
        label={words.sendCode}
        onPress={sendCode}
      />
    </View>
  )
}

const yearlyDraft = {
  id: 'yearly',
  name: words.yearly,
  saving: words.yearlySaving,
  price: words.yearlyPrice,
}

const monthlyDraft = {
  id: 'monthly',
  name: words.monthly,
  saving: null,
  price: words.monthlyPrice,
}

const draftPlans = [yearlyDraft, monthlyDraft]
type DraftPlan = (typeof draftPlans)[number]

export function PaywallDraft() {
  const [chosenPlan, setChosenPlan] = useState<DraftPlan>(yearlyDraft)
  const [isBuying, setIsBuying] = useState(false)
  const [isPremium, setIsPremium] = useState(false)

  async function subscribe() {
    setIsBuying(true)
    await waitForServer()
    setIsBuying(false)
    setIsPremium(true)
  }

  let label = words.subscribe.replace('{price}', chosenPlan.price)

  if (isPremium) {
    label = words.bought
  }

  return (
    <View style={looks.paywall}>
      <View
        accessibilityLabel={words.plan}
        role="radiogroup"
        style={looks.plans}
      >
        {draftPlans.map(function showPlan(plan) {
          const isChosen = plan.id == chosenPlan.id

          function choosePlan() {
            setChosenPlan(plan)
          }

          return (
            <Pressable
              aria-checked={isChosen}
              key={plan.id}
              role="radio"
              style={[looks.plan, isChosen && looks.chosenPlan]}
              onPress={choosePlan}
            >
              <View style={looks.planWords}>
                <Text style={looks.planName}>{plan.name}</Text>
                {plan.saving != null && (
                  <Text style={looks.saving}>{plan.saving}</Text>
                )}
              </View>
              <Text style={looks.planPrice}>{plan.price}</Text>
            </Pressable>
          )
        })}
      </View>
      <DraftButton
        corners={14}
        isBusy={isBuying}
        label={label}
        onPress={subscribe}
      />
    </View>
  )
}

interface DraftButtonProps {
  label: string
  corners: number
  isBusy: boolean
  onPress: () => void
}

function DraftButton({ label, corners, isBusy, onPress }: DraftButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      disabled={isBusy}
      role="button"
      style={[looks.button, { borderRadius: corners }]}
      onPress={onPress}
    >
      {isBusy && <ActivityIndicator color={DRAFT_CARD} />}
      {isBusy == false && <Text style={looks.buttonLabel}>{label}</Text>}
    </Pressable>
  )
}

const looks = StyleSheet.create({
  birthday: {
    gap: 8,
    padding: 20,
    borderRadius: 24,
    backgroundColor: DRAFT_PAGE,
  },
  birthdayLabel: {
    color: DRAFT_LABEL,
    fontSize: 16,
    fontWeight: '600',
  },
  signUp: {
    gap: 16,
    padding: 20,
    borderRadius: 24,
    backgroundColor: DRAFT_PAGE,
  },
  message: {
    color: DRAFT_TEXT,
    fontSize: 16,
    lineHeight: 22,
  },
  emailField: {
    padding: 16,
    borderWidth: 1,
    borderColor: DRAFT_BORDER,
    borderRadius: 12,
    backgroundColor: DRAFT_CARD,
    color: DRAFT_TEXT,
    fontSize: 18,
  },
  paywall: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 24,
    padding: 20,
    borderRadius: 24,
    backgroundColor: DRAFT_PAGE,
  },
  plans: {
    gap: 12,
  },
  plan: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: 16,
    borderWidth: 2,
    borderColor: DRAFT_BORDER,
    borderRadius: 14,
    backgroundColor: DRAFT_CARD,
  },
  chosenPlan: {
    borderColor: DRAFT_BLUE,
  },
  planWords: {
    gap: 4,
  },
  planName: {
    color: DRAFT_TEXT,
    fontSize: 18,
    fontWeight: '600',
  },
  saving: {
    color: DRAFT_BLUE,
    fontSize: 14,
  },
  planPrice: {
    color: DRAFT_TEXT,
    fontSize: 14,
  },
  button: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: DRAFT_BLUE,
  },
  buttonLabel: {
    color: DRAFT_CARD,
    fontSize: 17,
    fontWeight: '600',
  },
})
