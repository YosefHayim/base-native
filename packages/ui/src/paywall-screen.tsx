import { type ReactNode, useEffect, useState } from 'react'
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import { Icon } from './icon'
import { useLocale } from './locale'
import type { PaywallPeriod } from './paywall-dates'
import {
  PaywallPaymentLine,
  type PaywallPaymentWords,
} from './paywall-payment-line'
import { PaywallPlanChoice } from './paywall-plan-choice'
import { ScreenButton } from './screen-button'
import { ScreenFrame, type ScreenInsets } from './screen-frame'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { type ScreenAnswer, useScreenSend } from './use-screen-send'

export interface PaywallPlan {
  id: string
  name: string
  // As the store gives it, with its currency.
  price: string
  period: PaywallPeriod
  line?: string
  trialDays?: number
  // Only when your app really sends a reminder this many days before paying.
  reminderDaysBefore?: number
}

export interface PaywallWords extends PaywallPaymentWords {
  close: string
  perWeek: string
  perMonth: string
  perYear: string
  startTrial: string
  subscribe: string
  // Apple asks for the price and the renewal beside the button.
  afterTrial: string
  renews: string
  restore: string
  restoring: string
  terms: string
  privacy: string
  failed: string
}

interface PaywallScreenProps {
  title: string
  line?: string
  // What people get, one short line each.
  benefits: readonly string[]
  // Empty while the store still looks up its prices: the button waits.
  plans: readonly PaywallPlan[]
  defaultPlanId?: string
  // Return nothing when it worked, and also when the person closed the store's
  // own sheet. After paying, your app shows the next screen.
  onSubscribe: (planId: string) => ScreenAnswer | Promise<ScreenAnswer>
  onRestore: () => ScreenAnswer | Promise<ScreenAnswer>
  onTerms: () => void
  onPrivacy: () => void
  onClose?: (() => void) | undefined
  words?: Partial<PaywallWords>
  // The language of the dates. The app's own without it.
  locale?: string
  today?: Date
  picture?: ReactNode
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
}

interface SmallLinkProps {
  label: string
  disabled: boolean
  onPress: () => void
}

const DEFAULT_WORDS: PaywallWords = {
  close: 'Close',
  perWeek: 'a week',
  perMonth: 'a month',
  perYear: 'a year',
  today: 'Today',
  free: 'Free',
  reminder: "{date}: we'll remind you",
  startTrial: 'Try {days} days for free',
  subscribe: 'Subscribe',
  afterTrial: 'Then {price} {period}, until you cancel',
  renews: '{price} {period}, until you cancel',
  restore: 'Restore purchase',
  restoring: 'Looking for it…',
  terms: 'Terms',
  privacy: 'Privacy',
  failed: "That didn't go through, and nothing was charged. Try again.",
}

export function PaywallScreen({
  title,
  line,
  benefits,
  plans,
  defaultPlanId,
  onSubscribe,
  onRestore,
  onTerms,
  onPrivacy,
  onClose,
  words: ownWords,
  locale: ownLocale,
  today: chosenToday,
  picture,
  insets,
  style,
}: PaywallScreenProps) {
  const words = { ...DEFAULT_WORDS, ...ownWords }
  const theme = useTheme()
  const looks = useLooks(describeLooks)
  const locale = useLocale(ownLocale)
  const { height } = useWindowDimensions()
  // Everything moves closer there, so the payment days show without scrolling.
  const isShortPhone = height < TALL_PHONE_FROM

  const [chosenPlanId, setChosenPlanId] = useState(defaultPlanId)
  const [isRestoring, setIsRestoring] = useState(false)
  const [openedOn] = useState(function readToday() {
    return chosenToday ?? new Date()
  })

  const { isSending, problem, clearProblem, send } = useScreenSend(words.failed)

  const chosenPlan =
    plans.find(function isChosen(plan) {
      return plan.id == chosenPlanId
    }) ?? plans[0]

  const trialDays = chosenPlan?.trialDays ?? 0

  const periodWords = {
    week: words.perWeek,
    month: words.perMonth,
    year: words.perYear,
  }

  let buttonLabel = words.subscribe
  let renewal = words.renews

  if (trialDays > 0) {
    buttonLabel = words.startTrial.replace('{days}', String(trialDays))
    renewal = words.afterTrial
  }

  let renewalWithPrice = ''

  if (chosenPlan != null) {
    renewalWithPrice = renewal
      .replace('{price}', chosenPlan.price)
      .replace('{period}', periodWords[chosenPlan.period])
  }

  let restoreLabel = words.restore

  if (isRestoring) {
    restoreLabel = words.restoring
  }

  useEffect(
    function speakTheProblem() {
      // The other systems read a changed message by themselves.
      if (problem != null && Platform.OS == 'ios') {
        AccessibilityInfo.announceForAccessibility(problem.message)
      }
    },
    [problem],
  )

  function subscribe() {
    if (chosenPlan == null) {
      return
    }

    send(function askAppToSubscribe() {
      return onSubscribe(chosenPlan.id)
    })
  }

  async function restore() {
    setIsRestoring(true)
    await send(onRestore)
    setIsRestoring(false)
  }

  return (
    <ScreenFrame
      backLabel={words.close}
      backSign="close"
      footer={
        <View>
          <View accessibilityLiveRegion="polite">
            {problem != null && (
              <Text style={looks.problem}>{problem.message}</Text>
            )}
          </View>

          <ScreenButton
            disabled={isRestoring}
            isWaiting={
              chosenPlan == null || (isSending && isRestoring == false)
            }
            label={buttonLabel}
            onPress={subscribe}
          />

          <Text style={looks.renewal}>{renewalWithPrice}</Text>

          <View style={looks.links}>
            <SmallLink
              disabled={isSending}
              label={restoreLabel}
              onPress={restore}
            />
            <SmallLink disabled={false} label={words.terms} onPress={onTerms} />
            <SmallLink
              disabled={false}
              label={words.privacy}
              onPress={onPrivacy}
            />
          </View>
        </View>
      }
      insets={insets}
      picture={picture}
      style={style}
      title={title}
      onBack={onClose}
      {...(line != null && { line })}
    >
      <View style={[looks.parts, isShortPhone && looks.shortParts]}>
        <View style={[looks.benefits, isShortPhone && looks.shortBenefits]}>
          {benefits.map(function showBenefit(benefit) {
            return (
              <View key={benefit} style={looks.benefit}>
                <View style={looks.benefitSign}>
                  <Icon
                    color={theme.foreground}
                    height={18}
                    name="check"
                    width={18}
                  />
                </View>
                <Text style={looks.benefitWords}>{benefit}</Text>
              </View>
            )
          })}
        </View>

        <View
          accessibilityRole="radiogroup"
          style={[looks.plans, isShortPhone && looks.shortPlans]}
        >
          {plans.map(function showPlan(plan) {
            return (
              <PaywallPlanChoice
                disabled={isSending}
                isChosen={plan == chosenPlan}
                isShortPhone={isShortPhone}
                key={plan.id}
                line={plan.line}
                name={plan.name}
                period={periodWords[plan.period]}
                price={plan.price}
                onChoose={function choosePlan() {
                  setChosenPlanId(plan.id)
                  clearProblem()
                }}
              />
            )
          })}
        </View>

        {chosenPlan != null && (
          <PaywallPaymentLine
            isShortPhone={isShortPhone}
            key={chosenPlan.id}
            locale={locale}
            period={chosenPlan.period}
            price={chosenPlan.price}
            reminderDaysBefore={chosenPlan.reminderDaysBefore ?? 0}
            today={openedOn}
            trialDays={trialDays}
            words={words}
          />
        )}
      </View>
    </ScreenFrame>
  )
}

function SmallLink({ label, disabled, onPress }: SmallLinkProps) {
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={looks.link}
      onPress={onPress}
    >
      <Text style={looks.linkWords}>{label}</Text>
    </Pressable>
  )
}

const TALL_PHONE_FROM = 700

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    parts: {
      gap: 28,
    },
    shortParts: {
      gap: 12,
      marginTop: -10,
    },
    benefits: {
      gap: 10,
    },
    shortBenefits: {
      gap: 4,
    },
    benefit: {
      flexDirection: 'row',
      gap: 12,
    },
    // As high as the first line of words, so the check stands beside it.
    benefitSign: {
      height: 22,
      justifyContent: 'center',
    },
    benefitWords: {
      flex: 1,
      color: theme.foreground,
      fontSize: 16,
      lineHeight: 22,
    },
    plans: {
      gap: 10,
    },
    shortPlans: {
      gap: 8,
    },
    problem: {
      paddingBottom: 12,
      color: theme.destructive,
      fontSize: 14,
      lineHeight: 20,
    },
    // Keeps its height before the prices are here.
    renewal: {
      minHeight: 30,
      paddingTop: 10,
      color: theme.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
    },
    links: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      columnGap: 20,
    },
    link: {
      minWidth: 44,
      minHeight: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    linkWords: {
      color: theme.foreground,
      fontSize: 14,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)
