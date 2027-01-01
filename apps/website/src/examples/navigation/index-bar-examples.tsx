import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { IndexBar, type IndexBarGroup } from 'touchmade/index-bar'
import copy from '@/copy/index-bar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/page-style-sheet'

installThemeColors()

const sampleGroups = [
  { letter: copy.letterA, names: [copy.amber, copy.ash] },
  { letter: copy.letterB, names: [copy.blair, copy.blake] },
  { letter: copy.letterC, names: [copy.casey, copy.cleo] },
  { letter: copy.letterD, names: [copy.drew, copy.devon] },
] satisfies readonly IndexBarGroup[]

export function IndexBarExamples() {
  useEffect(installThemeColors, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.groupsNote} title={copy.groupsTitle}>
        <ExampleCase api={copy.leadingApi} name={copy.leadingName} span="half">
          <IndexBar entrance="none" groups={sampleGroups} style={styles.bar} />
        </ExampleCase>

        <ExampleCase api={copy.movedApi} name={copy.movedName} span="half">
          <IndexBar
            entrance="none"
            groups={sampleGroups}
            value={copy.letterC}
            style={styles.bar}
          />
        </ExampleCase>

        <ExampleCase api={copy.railApi} name={copy.railName} span="half">
          <RailBesideOwnContent />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function RailBesideOwnContent() {
  const [letter, setLetter] = useState('A')

  const chosenGroup = copy.showcaseGroups.find(function hasLetter(group) {
    return group.letter == letter
  })

  return (
    <View style={styles.ownContent}>
      <View style={styles.words}>
        <Text style={styles.names}>{chosenGroup?.names.join('\n')}</Text>
        <Text style={styles.hint}>{copy.railWords}</Text>
      </View>

      <IndexBar
        entrance="none"
        groups={copy.showcaseGroups}
        layout="rail"
        letters={RAIL_LETTERS}
        value={letter}
        onValueChange={setLetter}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    alignSelf: 'stretch',
    width: '100%',
  },
  ownContent: {
    width: '100%',
    height: 220,
    flexDirection: 'row',
    gap: 16,
  },
  words: {
    flex: 1,
    justifyContent: 'space-between',
  },
  names: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '500',
    lineHeight: 26,
  },
  hint: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})

const RAIL_LETTERS = Array.from(copy.railLetters)
