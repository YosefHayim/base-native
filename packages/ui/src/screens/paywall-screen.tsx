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
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useLocale } from '../design/locale'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import type { PaywallPeriod } from './paywall-dates'
import { PaywallPaymentLine } from './paywall-payment-line'
import { PaywallPlanChoice } from './paywall-plan-choice'
import {
  englishPaywallScreenWords,
  type PaywallWords,
} from './paywall-screen-words'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'
import { useScreenHeight } from './use-screen-height'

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

export type { PaywallWords } from './paywall-screen-words'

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
  words: passedWords,
  locale: passedLocale,
  today: chosenToday,
  picture,
  insets,
  style,
}: PaywallScreenProps) {
  const words = useWords(
    'paywallScreen',
    englishPaywallScreenWords,
    passedWords,
  )
  const design = useDesign()
  const styles = useStyles(createStyles)
  const locale = useLocale(passedLocale)
  const { height } = useWindowDimensions()
  // There, a button that always shows would cover the plans. It follows them.
  const { screen, isLow, measure } = useScreenHeight()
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

  const footer = (
    <View>
      <View accessibilityLiveRegion="polite">
        {problem != null && (
          <Text style={styles.problem}>{problem.message}</Text>
        )}
      </View>

      <ScreenButton
        disabled={isRestoring}
        isWaiting={chosenPlan == null || (isSending && isRestoring == false)}
        label={buttonLabel}
        onPress={subscribe}
      />

      <Text style={styles.renewal}>{renewalWithPrice}</Text>

      <View style={styles.links}>
        <SmallLink
          disabled={isSending}
          label={restoreLabel}
          onPress={restore}
        />
        <SmallLink disabled={false} label={words.terms} onPress={onTerms} />
        <SmallLink disabled={false} label={words.privacy} onPress={onPrivacy} />
      </View>
    </View>
  )

  return (
    <View ref={screen} style={[styles.screen, style]} onLayout={measure}>
      <ScreenFrame
        words={{ back: words.close }}
        backSign="close"
        insets={insets}
        picture={picture}
        title={title}
        onBack={onClose}
        {...(line != null && { line })}
        {...(isLow == false && { footer })}
      >
        <View style={[styles.parts, isShortPhone && styles.shortParts]}>
          <View style={[styles.benefits, isShortPhone && styles.shortBenefits]}>
            {benefits.map(function showBenefit(benefit) {
              return (
                <View key={benefit} style={styles.benefit}>
                  <View style={styles.benefitSign}>
                    <Icon
                      color={design.foreground}
                      height={18}
                      name="check"
                      width={18}
                    />
                  </View>
                  <Text style={styles.benefitWords}>{benefit}</Text>
                </View>
              )
            })}
          </View>

          <View
            accessibilityRole="radiogroup"
            style={[styles.plans, isShortPhone && styles.shortPlans]}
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

          {isLow && footer}
        </View>
      </ScreenFrame>
    </View>
  )
}

function SmallLink({ label, disabled, onPress }: SmallLinkProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      style={styles.link}
      onPress={onPress}
    >
      <Text style={styles.linkWords}>{label}</Text>
    </Pressable>
  )
}

const TALL_PHONE_FROM = 700

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
    },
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
      color: design.foreground,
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
      color: design.destructiveInk,
      fontSize: 14,
      lineHeight: 20,
    },
    // Keeps its height before the prices are here.
    renewal: {
      minHeight: 30,
      paddingTop: 10,
      color: design.mutedForeground,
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
      color: design.foreground,
      fontSize: 14,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
