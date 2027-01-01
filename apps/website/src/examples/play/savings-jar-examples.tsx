import { useState, useSyncExternalStore } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { SavingsJar } from 'touchmade/savings-jar'

import copy from '@/copy/savings-jar.json'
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

const greenDesign = createDesign({ brand: '#0f7b6c' })

export function SavingsJarExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.fullnessNote} title={copy.fullnessTitle}>
        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="third">
          <SavingsJar label={copy.emptyLabel} max={900} value={0} />
        </ExampleCase>

        <ExampleCase api={copy.halfApi} name={copy.halfName} span="third">
          <SavingsJar label={copy.halfLabel} max={800} value={420} />
        </ExampleCase>

        <ExampleCase api={copy.fullApi} name={copy.fullName} span="third">
          <SavingsJar label={copy.fullLabel} max={260} value={260} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.yoursNote} title={copy.yoursTitle}>
        <ExampleCase api={copy.unitApi} name={copy.unitName} span="third">
          <SavingsJar
            format={writeKilos}
            label={copy.unitLabel}
            markEvery={4}
            max={24}
            value={17.5}
          />
        </ExampleCase>

        <ExampleCase api={copy.colorApi} name={copy.colorName} span="third">
          <GreenJar />
        </ExampleCase>

        <ExampleCase
          api={copy.bothWaysApi}
          name={copy.bothWaysName}
          span="third"
        >
          <RainyDays />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="third">
          <SavingsJar
            label={copy.sizesLabel}
            max={1100}
            showCaption={false}
            size="sm"
            value={730}
          />
        </ExampleCase>

        <ExampleCase api={copy.mediumApi} name={copy.mediumName} span="third">
          <SavingsJar label={copy.sizesLabel} max={1100} value={730} />
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="third">
          <SavingsJar
            label={copy.sizesLabel}
            max={1100}
            size="lg"
            value={730}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

// The outermost design colors the whole web page. This one repeats the docs' own
// colors, so the green stays inside this example.
function GreenJar() {
  const docsMode = useSyncExternalStore(
    subscribeToTheme,
    readThemeMode,
    readBuiltPageTheme,
  )

  return (
    <DesignProvider colorMode="system">
      <DesignProvider colorMode={docsMode} design={greenDesign}>
        <SavingsJar label={copy.colorLabel} max={640} value={512} />
      </DesignProvider>
    </DesignProvider>
  )
}

function RainyDays() {
  const [saved, setSaved] = useState(300)

  function takeOut() {
    setSaved(Math.max(saved - 100, 0))
  }

  function putIn() {
    setSaved(saved + 100)
  }

  return (
    <View style={styles.jarAndButtons}>
      <SavingsJar label={copy.bothWaysLabel} max={500} value={saved} />

      <View style={styles.buttons}>
        <Button
          disabled={saved == 0}
          entrance="none"
          label={copy.takeOut}
          onPress={takeOut}
          size="sm"
          variant="outline"
        />
        <Button
          entrance="none"
          label={copy.putIn}
          onPress={putIn}
          size="sm"
          variant="outline"
        />
      </View>
    </View>
  )
}

function writeKilos(amount: number): string {
  return `${amount} kg`
}

const styles = StyleSheet.create({
  jarAndButtons: {
    gap: 16,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
})
