import { useState, useSyncExternalStore } from 'react'
import { StyleSheet, View } from 'react-native'
import { BreathPacer } from 'touchmade/breath-pacer'
import { Button } from 'touchmade/button'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'

import copy from '@/copy/breath-pacer.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import {
  readBuiltPageTheme,
  readThemeMode,
  subscribeToTheme,
} from '@/docs/theme/theme-document'

const boxPattern = { in: 4, holdFull: 4, out: 4, holdEmpty: 4 }
const evenPattern = { in: 5.5, out: 5.5 }
const greenDesign = createDesign({ brand: '#0f7b6c' })

const spanishLabels = {
  in: copy.wordsIn,
  holdFull: copy.wordsHold,
  out: copy.wordsOut,
}

export function BreathPacerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.patternNote} title={copy.patternTitle}>
        <ExampleCase api={copy.boxApi} name={copy.boxName} span="half">
          <BreathPacer pattern={boxPattern} />
        </ExampleCase>

        <ExampleCase api={copy.evenApi} name={copy.evenName} span="half">
          <GreenPacer />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.useNote} title={copy.useTitle}>
        <ExampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <BreathPacer
            words={{
              pause: copy.wordsPause,
              ...spanishLabels,
              start: copy.wordsStart,
            }}
            size="sm"
          />
        </ExampleCase>

        <ExampleCase api={copy.appApi} name={copy.appName} span="half">
          <OneCalmBreath />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

// The outermost design colors the whole web page. This one repeats the docs' own
// colors, so the green stays inside this example.
function GreenPacer() {
  const docsMode = useSyncExternalStore(
    subscribeToTheme,
    readThemeMode,
    readBuiltPageTheme,
  )

  return (
    <DesignProvider colorMode="system">
      <DesignProvider colorMode={docsMode} design={greenDesign}>
        <BreathPacer pattern={evenPattern} />
      </DesignProvider>
    </DesignProvider>
  )
}

function OneCalmBreath() {
  const [isRunning, setIsRunning] = useState(false)

  function startOrPause() {
    setIsRunning(isRunning == false)
  }

  function pickButtonLabel() {
    if (isRunning) {
      return copy.appPause
    }

    return copy.appStart
  }

  return (
    <View style={styles.pacerAndButton}>
      <BreathPacer
        onRunningChange={setIsRunning}
        pattern={evenPattern}
        pressable={false}
        rounds={1}
        running={isRunning}
        size="sm"
      />

      <Button
        entrance="none"
        label={pickButtonLabel()}
        onPress={startOrPause}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  pacerAndButton: {
    alignItems: 'center',
    gap: 18,
  },
})
