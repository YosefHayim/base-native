import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Peek } from 'touchmade/peek'
import { Switch } from 'touchmade/switch'

import copy from '@/copy/peek.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function PeekExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <ExampleCase api={copy.codeApi} name={copy.codeName} span="half">
          <View style={styles.lensRoom}>
            <Peek label={copy.codeLabel} textStyle={styles.code}>
              {copy.code}
            </Peek>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.addressApi} name={copy.addressName} span="half">
          <View style={styles.lensRoom}>
            <Peek label={copy.addressLabel}>{copy.address}</Peek>
          </View>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.openNote} title={copy.openTitle}>
        <ExampleCase
          api={copy.openFirstApi}
          name={copy.openFirstName}
          span="half"
        >
          <View style={styles.lensRoom}>
            <Peek
              defaultOpen
              label={copy.openFirstLabel}
              textStyle={styles.password}
            >
              {copy.openFirstWords}
            </Peek>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.appApi} name={copy.appName} span="half">
          <View style={styles.lensRoom}>
            <SalaryRow />
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function SalaryRow() {
  const [areAmountsShown, setAreAmountsShown] = useState(false)

  return (
    <View style={styles.salary}>
      <View style={styles.salaryRow}>
        <Text style={styles.salaryLabel}>{copy.appLabel}</Text>
        <Peek
          label={copy.appLabel}
          onOpenChange={setAreAmountsShown}
          open={areAmountsShown}
          textStyle={styles.amount}
        >
          {copy.appWords}
        </Peek>
      </View>

      <View style={styles.salaryRow}>
        <Text style={styles.switchLabel}>{copy.appSwitch}</Text>
        <Switch
          checked={areAmountsShown}
          entrance="none"
          label={copy.appSwitch}
          onCheckedChange={setAreAmountsShown}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  // A lens above a finger needs room, and the tile cuts off what leaves it.
  lensRoom: {
    width: '100%',
    minHeight: 104,
    alignItems: 'center',
    justifyContent: 'center',
  },
  code: {
    fontSize: 36,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: 1,
  },
  password: {
    fontSize: 20,
    fontWeight: '500',
  },
  salary: {
    width: '100%',
    maxWidth: 280,
    gap: 16,
  },
  salaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  salaryLabel: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  switchLabel: {
    color: design.foreground,
    fontSize: 14,
  },
  amount: {
    fontSize: 18,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
})
