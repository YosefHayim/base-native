import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { JumpSeparator, Separator } from 'touchmade/separator'

import copy from '@/copy/separator.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { MonthList } from './separator-months'

export function SeparatorExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.jumpNote} title={copy.jumpTitle}>
        <ExampleCase api={copy.stickyApi} name={copy.stickyName} span="half">
          <View style={styles.list}>
            <MonthList />
          </View>
        </ExampleCase>

        <ExampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <MenuPart />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.linesNote} title={copy.linesTitle}>
        <ExampleCase
          api={copy.horizontalApi}
          name={copy.horizontal}
          span="half"
        >
          <View style={styles.above}>
            <Text style={styles.words}>{copy.aboveLine}</Text>
            <Separator entrance="none" />
            <Text style={styles.words}>{copy.belowLine}</Text>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.verticalApi} name={copy.vertical} span="half">
          <View style={styles.beside}>
            <Text style={styles.words}>{copy.leftWords}</Text>
            <Separator entrance="none" orientation="vertical" />
            <Text style={styles.words}>{copy.rightWords}</Text>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function MenuPart() {
  const [part, setPart] = useState(copy.lettersValue)

  return (
    <JumpSeparator
      onValueChange={setPart}
      places={copy.menuParts}
      value={part}
    />
  )
}

const styles = StyleSheet.create({
  list: {
    width: '100%',
    height: 260,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 14,
    borderCurve: 'continuous',
  },
  above: {
    width: '100%',
    maxWidth: 260,
    gap: 14,
  },
  beside: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  words: {
    color: design.foreground,
    fontSize: 15,
  },
})
