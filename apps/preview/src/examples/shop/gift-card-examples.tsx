import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { GiftCard } from 'touchmade/gift-card'

import copy from '@/copy/gift-card.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const hebrewLabels = {
  ...copy.hebrewWords,
  forName: function writeFor(name: string) {
    return copy.hebrewFor.replace('{name}', name)
  },
  fromName: function writeFrom(name: string) {
    return copy.hebrewFromName.replace('{name}', name)
  },
  leftOf: function writeLeft(amount: string) {
    return copy.hebrewLeft.replace('{amount}', amount)
  },
  until: function writeUntil(day: string) {
    return copy.hebrewUntil.replace('{day}', day)
  },
  ended: function writeEnded(day: string) {
    return copy.hebrewEnded.replace('{day}', day)
  },
}

const gift = {
  amount: 5000,
  currency: 'USD',
  from: copy.from,
  locale: copy.locale,
  message: copy.message,
  to: copy.to,
  today: new Date(2027, 2, 9),
}

const lastDay = new Date(2029, 2, 31)

export function GiftCardExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.getNote} title={copy.getTitle}>
        <ExampleCase api={copy.wrappedApi} name={copy.wrappedName} span="half">
          <GiftCard {...gift} code={copy.code} defaultOpen={false} />
        </ExampleCase>
        <ExampleCase api={copy.openApi} name={copy.openName} span="half">
          <GiftCard {...gift} code={copy.code} validUntil={lastDay} />
        </ExampleCase>
        <ExampleCase api={copy.partApi} name={copy.partName} span="half">
          <GiftCard
            {...gift}
            balance={1250}
            code={copy.code}
            validUntil={lastDay}
          />
        </ExampleCase>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={styles.wide}>
            <DirectionProvider direction="rtl">
              <GiftCard
                {...gift}
                balance={1250}
                code={copy.code}
                currency="ILS"
                defaultOpen={false}
                from={copy.hebrewFrom}
                words={hebrewLabels}
                locale="he-IL"
                message={copy.hebrewMessage}
                to={copy.hebrewTo}
                validUntil={lastDay}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <GiftCard {...gift} balance={0} code={copy.code} />
        </ExampleCase>
        <ExampleCase api={copy.endedApi} name={copy.endedName} span="half">
          <GiftCard
            {...gift}
            code={copy.code}
            validUntil={new Date(2027, 1, 28)}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.giveNote} title={copy.giveTitle}>
        <ExampleCase api={copy.giveApi} name={copy.giveName} span="half">
          <GiftCard {...gift} />
        </ExampleCase>
        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <GiftCard
            {...gift}
            amount={123456789}
            message={copy.longMessage}
            to={copy.longTo}
          />
        </ExampleCase>
        <ExampleCase api={copy.onlyApi} name={copy.onlyName} span="half">
          <GiftCard amount={2500} currency="USD" locale={copy.locale} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  wide: {
    alignSelf: 'stretch',
  },
})
