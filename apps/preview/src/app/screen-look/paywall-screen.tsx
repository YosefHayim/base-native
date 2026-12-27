import { DirectionProvider } from 'base-native/direction'
import { type PaywallPlan, PaywallScreen } from 'base-native/paywall-screen'
import type { ScreenInsets } from 'base-native/screen-frame'
import type { ScreenAnswer } from 'base-native/use-screen-send'
import { useLocalSearchParams } from 'expo-router'
import { useWindowDimensions } from 'react-native'

import copy from '@/copy/paywall-screen.json'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

const yearly: PaywallPlan = {
  ...copy.plans.year,
  id: 'year',
  period: 'year',
  trialDays: 7,
  reminderDaysBefore: 2,
}

const monthly: PaywallPlan = {
  ...copy.plans.month,
  id: 'month',
  period: 'month',
}

async function subscribe() {}

async function waitForever() {
  await new Promise(function neverFinish() {})
}

async function loseConnection() {
  throw new Error('No connection')
}

const answers = {
  done: subscribe,
  waiting: waitForever,
  failed: loseConnection,
}

async function findNothing() {
  return { message: copy.nothingToRestore }
}

function ignorePress() {}

interface LookParams extends Record<string, string> {
  state: keyof typeof answers
  language: 'english' | 'german' | 'hebrew'
  phone: string
}

interface ExampleProps {
  insets?: ScreenInsets
  onSubscribe: () => Promise<ScreenAnswer>
}

interface TranslatedExampleProps extends ExampleProps {
  language: 'german' | 'hebrew'
  locale: string
}

export default function PaywallScreenRoute() {
  const {
    state = 'done',
    language = 'english',
    phone,
  } = useLocalSearchParams<LookParams>()

  const { height } = useWindowDimensions()
  const onSubscribe = answers[state]
  const insets = { top: 47, bottom: 18 }

  if (phone != null) {
    return (
      <PhoneStage device="iphone">
        <EnglishExample onSubscribe={onSubscribe} />
      </PhoneStage>
    )
  }

  if (language == 'german') {
    return (
      <TranslatedExample
        insets={insets}
        language="german"
        locale="de"
        onSubscribe={onSubscribe}
      />
    )
  }

  if (language == 'hebrew') {
    return (
      <DirectionProvider direction="rtl" entrance="none" style={{ height }}>
        <TranslatedExample
          insets={insets}
          language="hebrew"
          locale="he"
          onSubscribe={onSubscribe}
        />
      </DirectionProvider>
    )
  }

  return <EnglishExample insets={insets} onSubscribe={onSubscribe} />
}

function EnglishExample({ insets, onSubscribe }: ExampleProps) {
  return (
    <PaywallScreen
      benefits={copy.benefits}
      line={copy.offerLine}
      locale="en-GB"
      plans={[yearly, monthly]}
      title={copy.offer}
      onClose={ignorePress}
      onPrivacy={ignorePress}
      onRestore={findNothing}
      onSubscribe={onSubscribe}
      onTerms={ignorePress}
      {...(insets != null && { insets })}
    />
  )
}

function TranslatedExample({
  insets,
  language,
  locale,
  onSubscribe,
}: TranslatedExampleProps) {
  const translated = copy[language]

  return (
    <PaywallScreen
      benefits={translated.benefits}
      line={translated.line}
      locale={locale}
      plans={[
        {
          ...yearly,
          name: translated.yearName,
          price: translated.yearPrice,
          line: translated.yearLine,
        },
        {
          ...monthly,
          name: translated.monthName,
          price: translated.monthPrice,
        },
      ]}
      title={translated.title}
      words={translated.words}
      onClose={ignorePress}
      onPrivacy={ignorePress}
      onRestore={findNothing}
      onSubscribe={onSubscribe}
      onTerms={ignorePress}
      {...(insets != null && { insets })}
    />
  )
}
