import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/your-code.json'
import { Segments } from '@/docs/component-page/segments'
import { GuideText } from '@/docs/guide/guide-text'
import { docsColors, pickCodeFont } from '@/docs/theme/docs-colors'

type UpdateCase = 'missing' | 'changed' | 'difference' | 'replace'

const { cases, chooseLabel } = copy.update

const caseSegments = [
  { name: 'missing', label: cases.missing.label },
  { name: 'changed', label: cases.changed.label },
  { name: 'difference', label: cases.difference.label },
  { name: 'replace', label: cases.replace.label },
] as const

// What the command prints and does, as it really stands in the terminal.
export function UpdateCases() {
  const [chosenCase, setChosenCase] = useState<UpdateCase>('changed')
  const { line, output } = cases[chosenCase]

  return (
    <View id="update-cases" style={styles.cases} testID="guide-choices">
      <Segments
        chosen={chosenCase}
        hasLabels={true}
        isRadioGroup={true}
        label={chooseLabel}
        segments={caseSegments}
        onChoose={setChosenCase}
      />
      <View style={styles.terminal}>
        <Text selectable style={styles.output}>
          {output}
        </Text>
        {chosenCase == 'difference' && <ChangedLines />}
      </View>
      <GuideText lines={[line]} />
    </View>
  )
}

// The colors of the terminal: a changed line is red or green, and the words that
// changed in it are stronger.
function ChangedLines() {
  const { removedLine, addedLine, restOfOutput } = cases.difference

  return (
    <>
      <Text selectable style={[styles.output, styles.removedLine]}>
        {removedLine.start}
        <Text style={styles.removedWord}>{removedLine.changedWord}</Text>
        {removedLine.end}
      </Text>
      <Text selectable style={[styles.output, styles.addedLine]}>
        {addedLine.start}
        <Text style={styles.addedWord}>{addedLine.changedWord}</Text>
        {addedLine.end}
      </Text>
      <Text selectable style={styles.output}>
        {restOfOutput}
      </Text>
    </>
  )
}

const styles = StyleSheet.create({
  cases: {
    gap: 16,
    marginTop: 8,
  },
  terminal: {
    minHeight: 158,
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: docsColors.stage,
  },
  output: {
    color: design.foreground,
    fontFamily: pickCodeFont(),
    fontSize: 13,
    lineHeight: 23,
  },
  // From one edge of the terminal to the other.
  removedLine: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
    backgroundColor: docsColors.removedLine,
  },
  addedLine: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
    backgroundColor: docsColors.addedLine,
  },
  removedWord: {
    fontWeight: '600',
    backgroundColor: docsColors.removedWord,
  },
  addedWord: {
    fontWeight: '600',
    backgroundColor: docsColors.addedWord,
  },
})
