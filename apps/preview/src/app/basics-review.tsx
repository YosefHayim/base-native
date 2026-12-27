import { Avatar } from 'base-native/avatar'
import { Dot } from 'base-native/dot'
import { theme } from 'base-native/theme'
import { Link } from 'expo-router'
import type { ReactNode } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ButtonShowcase } from '@/pages/button-showcase'
import { DetailListShowcase } from '@/pages/detail-list-showcase'
import { EditableTextShowcase } from '@/pages/editable-text-showcase'
import { HighlightTextShowcase } from '@/pages/highlight-text-showcase'
import { KeyboardFormShowcase } from '@/pages/keyboard-form-showcase'
import { ListFooterShowcase } from '@/pages/list-footer-showcase'
import { LoadingCoverShowcase } from '@/pages/loading-cover-showcase'
import { MoneyFieldShowcase } from '@/pages/money-field-showcase'
import { MultiSelectShowcase } from '@/pages/multi-select-showcase'
import { LargeTitlePage } from '@/pages/nav-bar-preview'
import { NumberFieldShowcase } from '@/pages/number-field-showcase'
import { PhoneFieldShowcase } from '@/pages/phone-field-showcase'
import { RatingShowcase } from '@/pages/rating-showcase'
import { SectionListShowcase } from '@/pages/section-list-showcase'
import { TabBarShowcase } from '@/pages/tab-bar-showcase'
import { TabsShowcase } from '@/pages/tabs-showcase'
import { TimePickerShowcase } from '@/pages/time-picker-showcase'

type PageAddress = `/components/${string}`

interface ReviewedControlProps {
  numbers: string
  name: string
  tryThis: string
  address?: PageAddress
  children?: ReactNode
}

export default function BasicsReviewRoute() {
  return (
    <SafeAreaView style={looks.page}>
      <ScrollView
        contentContainerStyle={looks.column}
        keyboardShouldPersistTaps="handled"
      >
        <Text aria-level={1} role="heading" style={looks.title}>
          The 20 basics
        </Text>

        <ReviewedControl
          address="/components/keyboard-form"
          name="A form above the keyboard, with previous, next and done"
          numbers="1 and 2"
          tryThis="Best on a phone: press a field near the bottom."
        >
          <KeyboardFormShowcase />
        </ReviewedControl>

        <ReviewedControl
          address="/components/multi-select"
          name="Choose several from a list"
          numbers="3"
          tryThis="Open it, search, and choose more than fit."
        >
          <MultiSelectShowcase />
        </ReviewedControl>

        <ReviewedControl
          address="/components/time-picker"
          name="Time picker"
          numbers="4"
          tryThis="Turn the wheels, or type the time."
        >
          <TimePickerShowcase />
        </ReviewedControl>

        <ReviewedControl
          address="/components/rating"
          name="Give stars"
          numbers="5"
          tryThis="Press a star, or slide over them."
        >
          <RatingShowcase />
        </ReviewedControl>

        <ReviewedControl
          address="/components/phone-field"
          name="Phone number"
          numbers="6"
          tryThis="Change the country, or paste a number that starts with +."
        >
          <PhoneFieldShowcase />
        </ReviewedControl>

        <ReviewedControl
          address="/components/money-field"
          name="Amount of money"
          numbers="7"
          tryThis="Type a large amount and change a digit in the middle."
        >
          <MoneyFieldShowcase />
        </ReviewedControl>

        <ReviewedControl
          address="/components/number-field"
          name="Number with minus and plus"
          numbers="8"
          tryThis="Hold the plus."
        >
          <NumberFieldShowcase />
        </ReviewedControl>

        <ReviewedControl
          address="/components/button"
          name="A button that shows its progress"
          numbers="9"
          tryThis="Press it and watch it wait, then finish."
        >
          <ButtonShowcase />
        </ReviewedControl>

        <ReviewedControl
          address="/components/loading-cover"
          name="A cover while something loads"
          numbers="10"
          tryThis="Start it, and press what is under it."
        >
          <LoadingCoverShowcase />
        </ReviewedControl>

        <ReviewedControl
          address="/components/tab-bar"
          name="Counts on tabs"
          numbers="11"
          tryThis="Finish the task and watch the count."
        >
          <TabBarShowcase />
        </ReviewedControl>

        <ReviewedControl
          address="/components/tabs"
          name="Tabs you can swipe"
          numbers="12"
          tryThis="Swipe the page sideways and watch the marker."
        >
          <TabsShowcase />
        </ReviewedControl>

        <ReviewedControl
          address="/components/nav-bar"
          name="A large title that shrinks"
          numbers="13"
          tryThis="Scroll the page inside."
        >
          <LargeTitlePage />
        </ReviewedControl>

        <ReviewedControl
          address="/components/section-list"
          name="A long list in groups"
          numbers="14"
          tryThis="Slide over the letters at the side."
        >
          <SectionListShowcase />
        </ReviewedControl>

        <ReviewedControl
          address="/components/list-footer"
          name="The next page loads by itself"
          numbers="15"
          tryThis="Scroll to the end. The last page fails once on purpose."
        >
          <ListFooterShowcase />
        </ReviewedControl>

        <ReviewedControl
          address="/components/detail-list"
          name="Details of an order or a person"
          numbers="16"
          tryThis="Press a line to copy it."
        >
          <DetailListShowcase />
        </ReviewedControl>

        <ReviewedControl
          name="Success screen"
          numbers="17"
          tryThis="This one comes with the app screens, in their own pull request."
        />

        <ReviewedControl
          address="/components/editable-text"
          name="Change a text in place"
          numbers="18"
          tryThis="Press the text and type. Escape brings the old one back."
        >
          <EditableTextShowcase />
        </ReviewedControl>

        <ReviewedControl
          address="/components/highlight-text"
          name="Mark the words that were searched"
          numbers="19"
          tryThis="Type a part of a word."
        >
          <HighlightTextShowcase />
        </ReviewedControl>

        <ReviewedControl
          address="/components/avatar"
          name="Who is online"
          numbers="20"
          tryThis="Each state has its own shape, not only its own color."
        >
          <View style={looks.people}>
            <Dot entrance="none" presence="online" size="xl" />
            <Dot entrance="none" presence="busy" size="xl" />
            <Dot entrance="none" presence="away" size="xl" />
            <Dot entrance="none" presence="offline" size="xl" />
            <Avatar
              entrance="none"
              name="Mara Ruiz"
              presence="online"
              size="lg"
            />
            <Avatar entrance="none" name="Jon Kim" presence="busy" size="lg" />
            <Avatar
              entrance="none"
              name="Ada Stone"
              presence="away"
              size="lg"
            />
            <Avatar
              entrance="none"
              name="Leo Bauer"
              presence="offline"
              size="lg"
            />
          </View>
        </ReviewedControl>
      </ScrollView>
    </SafeAreaView>
  )
}

function ReviewedControl({
  numbers,
  name,
  tryThis,
  address,
  children,
}: ReviewedControlProps) {
  return (
    <View style={looks.control}>
      <Text aria-level={2} role="heading" style={looks.name}>
        {`${numbers}. ${name}`}
      </Text>
      <Text style={looks.line}>{tryThis}</Text>

      {children != null && <View style={looks.showcase}>{children}</View>}

      {address != null && (
        <Link href={address} style={looks.link}>
          <Text>Open its page</Text>
        </Link>
      )}
    </View>
  )
}

const looks = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: theme.background,
  },
  column: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 720,
    gap: 56,
    paddingHorizontal: 20,
    paddingVertical: 48,
  },
  title: {
    color: theme.foreground,
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
  control: {
    gap: 6,
  },
  name: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 15,
  },
  showcase: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  people: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 16,
  },
  link: {
    color: theme.foreground,
    fontSize: 15,
    textDecorationLine: 'underline',
  },
})
