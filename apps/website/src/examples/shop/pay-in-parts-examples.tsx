import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { PayInParts } from 'touchmade/pay-in-parts'

import copy from '@/copy/pay-in-parts.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import {
  allPaid,
  dayAfterSecond,
  firstRefunded,
  largeParts,
  onePaid,
  planDay,
  secondFailed,
  secondOnItsWay,
  secondPaidEarly,
  secondWithFee,
  threeParts,
  twoYears,
  yenParts,
} from './pay-in-parts-plans'

const hebrewLabels = {
  ...copy.hebrewWords,
  paidOf: function writePaid(paid: string, total: string) {
    return copy.hebrewPaidOf.replace('{paid}', paid).replace('{total}', total)
  },
  paidOn: function writePaidDay(day: string) {
    return copy.hebrewPaidOn.replace('{day}', day)
  },
  paidEarly: function writeEarlyDay(day: string) {
    return copy.hebrewPaidEarly.replace('{day}', day)
  },
  late: function writeLate(days: number) {
    return copy.hebrewLate.replace('{days}', String(days))
  },
  dueIn: function writeDue(days: number) {
    return copy.hebrewDueIn.replace('{days}', String(days))
  },
}

const plan = {
  currency: 'USD',
  locale: copy.locale,
  today: planDay,
  onPay: leavePayPress,
}

function leavePayPress() {}

export function PayInPartsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.nextApi} name={copy.nextName} span="half">
          <PayInParts {...plan} payments={onePaid} />
        </ExampleCase>
        <ExampleCase api={copy.lateApi} name={copy.lateName} span="half">
          <PayInParts {...plan} payments={onePaid} today={dayAfterSecond} />
        </ExampleCase>
        <ExampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <PayInParts {...plan} payments={secondFailed} />
        </ExampleCase>
        <ExampleCase
          api={copy.processingApi}
          name={copy.processingName}
          span="half"
        >
          <PayInParts {...plan} payments={secondOnItsWay} />
        </ExampleCase>
        <ExampleCase api={copy.earlyApi} name={copy.earlyName} span="half">
          <PayInParts {...plan} payments={secondPaidEarly} />
        </ExampleCase>
        <ExampleCase api={copy.doneApi} name={copy.doneName} span="half">
          <PayInParts {...plan} payments={allPaid} />
        </ExampleCase>
        <ExampleCase api={copy.feeApi} name={copy.feeName} span="half">
          <PayInParts
            {...plan}
            payments={secondWithFee}
            today={dayAfterSecond}
          />
        </ExampleCase>
        <ExampleCase
          api={copy.refundedApi}
          name={copy.refundedName}
          span="half"
        >
          <PayInParts {...plan} payments={firstRefunded} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.splitNote} title={copy.splitTitle}>
        <ExampleCase api={copy.centsApi} name={copy.centsName} span="half">
          <PayInParts {...plan} payments={threeParts} />
        </ExampleCase>
        <ExampleCase api={copy.yenApi} name={copy.yenName} span="half">
          <PayInParts {...plan} currency="JPY" payments={yenParts} />
        </ExampleCase>
        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <PayInParts {...plan} payments={twoYears} />
        </ExampleCase>
        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <PayInParts {...plan} currency="VND" payments={largeParts} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.otherNote} title={copy.otherTitle}>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={styles.wide}>
            <DirectionProvider direction="rtl">
              <PayInParts
                {...plan}
                currency="ILS"
                locale="he-IL"
                payments={onePaid}
                words={hebrewLabels}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
        <ExampleCase api={copy.ghostApi} name={copy.ghostName} span="half">
          <PayInParts
            currency="USD"
            locale={copy.locale}
            payments={onePaid}
            today={planDay}
            variant="ghost"
          />
        </ExampleCase>
        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <PayInParts {...plan} payments={[]} />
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
