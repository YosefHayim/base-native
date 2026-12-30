import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Gauge } from 'touchmade/gauge'

import copy from '@/copy/gauge.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function GaugeExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase api={copy.speedApi} name={copy.speedName} span="half">
          <Gauge
            description={copy.speedDescription}
            entrance="none"
            formatValue={writeSpeed}
            label={copy.speedLabel}
            mark={copy.speedMark}
            value={84}
          />
        </ExampleCase>

        <ExampleCase api={copy.sleepApi} name={copy.sleepName} span="half">
          <Gauge
            areas={copy.sleepAreas}
            entrance="none"
            label={copy.sleepLabel}
            layout="dial"
            value={82}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.pressureApi}
          name={copy.pressureName}
          span="half"
        >
          <Gauge
            areas={copy.pressureAreas}
            entrance="none"
            formatValue={writePressure}
            label={copy.pressureLabel}
            layout="dial"
            max={4}
            value={2.4}
            variant="needle"
          />
        </ExampleCase>

        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <View style={styles.list}>
            {copy.batteries.map(function showBattery({ name, value, note }) {
              return (
                <View key={name} style={styles.row}>
                  <Gauge
                    areas={copy.batteryAreas}
                    entrance="none"
                    formatValue={writePercent}
                    label={name}
                    layout="dial"
                    size="sm"
                    style={styles.small}
                    value={value}
                  />
                  <View style={styles.words}>
                    <Text style={styles.name}>{name}</Text>
                    <Text style={styles.note}>{note}</Text>
                  </View>
                </View>
              )
            })}
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function writeSpeed(amount: number) {
  return copy.speedUnit.replace('{amount}', String(amount))
}

function writePressure(amount: number) {
  return copy.pressureUnit.replace('{amount}', amount.toFixed(1))
}

function writePercent(amount: number) {
  return copy.smallUnit.replace('{amount}', String(amount))
}

const styles = StyleSheet.create({
  list: {
    width: '100%',
    maxWidth: 280,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  small: {
    width: 64,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: design.foreground,
    fontSize: design.bodySize,
    fontWeight: '600',
  },
  note: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
