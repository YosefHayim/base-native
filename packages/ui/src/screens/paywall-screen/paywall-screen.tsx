import { type ReactNode, useEffect, useState } from 'react'
import {
  AccessibilityInfo,
  Platform,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { type ScreenAnswer, useScreenSend } from '../../hooks/use-screen-send'
import { Text } from '../../words-and-labels/text/text'
import { PaymentLine } from '../payment-line/payment-line'
import { PaywallLinks } from '../paywall-links'
import { findChosenPlan, type PaywallPlan } from '../plan-choice/parts'
import { PlanChoice } from '../plan-choice/plan-choice'
import { ScreenButton } from '../screen-button'
import { ScreenFrame } from '../screen-frame'
import type { ScreenInsets } from '../screen-insets'
import { useScreenHeight } from '../use-screen-height'
import { WhatYouGet } from '../what-you-get'
import { type PaywallWords, usePaywallWords } from './words'

export type { PaywallPlan } from '../plan-choice/parts'
export type { PaywallWords } from './words'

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
  locale,
  today: chosenToday,
  picture,
  insets,
  style,
}: PaywallScreenProps) {
  const words = usePaywallWords(passedWords)
  const styles = useStyles(createStyles)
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

  const chosenPlan = findChosenPlan(plans, chosenPlanId)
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

  function choosePlan(planId: string) {
    setChosenPlanId(planId)
    clearProblem()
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

      <PaywallLinks
        disabled={isSending}
        restoring={isRestoring}
        words={passedWords}
        onRestore={restore}
        onTerms={onTerms}
        onPrivacy={onPrivacy}
      />
    </View>
  )

  // Each line inside the frame is one area. To take an area out, delete it.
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
          <WhatYouGet benefits={benefits} compact={isShortPhone} />

          <PlanChoice
            chosenPlanId={chosenPlan?.id}
            compact={isShortPhone}
            disabled={isSending}
            plans={plans}
            words={passedWords}
            onChoose={choosePlan}
          />

          {chosenPlan != null && (
            <PaymentLine
              compact={isShortPhone}
              key={chosenPlan.id}
              locale={locale}
              period={chosenPlan.period}
              price={chosenPlan.price}
              reminderDaysBefore={chosenPlan.reminderDaysBefore ?? 0}
              today={openedOn}
              trialDays={trialDays}
              words={passedWords}
            />
          )}

          {isLow && footer}
        </View>
      </ScreenFrame>
    </View>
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
  })

  return styles
}

prepareStyles(createStyles)
