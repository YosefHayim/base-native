import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { useThemeSpread } from 'touchmade/use-theme-spread'

import copy from '@/copy/theme-toggle.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { PageThemeToggle } from '@/docs/theme/page-theme-toggle'
import { storeThemeMode } from '@/docs/theme/theme-document'
import { usePageTheme } from '@/docs/theme/use-page-theme'
import { SHOWN_SCENE_NAMES } from '@/theme-effects/shown-effects'
import { type SceneName, useAllScenes } from '@/theme-effects/use-all-scenes'

const buttonLabels = { light: copy.ownDark, dark: copy.ownLight }

const SCENE_APIS: Record<SceneName, string> = {
  skeleton: 'spread={skeletonScene}',
  archer: 'spread={archerScene}',
  samurai: 'spread={samuraiScene}',
  ninja: 'spread={ninjaScene}',
  record: 'spread={recordScene}',
  tablecloth: 'spread={tableclothScene}',
  screw: 'spread={screwScene}',
  swallow: 'spread={swallowScene}',
  'air-cushion': 'spread={airCushionScene}',
  ball: 'spread={ballScene}',
  zip: 'spread={zipScene}',
  skater: 'spread={skaterScene}',
  cat: 'spread={catScene}',
  penguin: 'spread={penguinScene}',
  octopus: 'spread={octopusScene}',
  sign: 'spread={signScene}',
  letter: 'spread={letterScene}',
  clap: 'spread={clapScene}',
  fishing: 'spread={fishingScene}',
  astronaut: 'spread={astronautScene}',
  pixels: 'spread={pixelsScene}',
  magnet: 'spread={magnetScene}',
  'station-board': 'spread={stationBoardScene}',
  'paper-bird': 'spread={paperBirdScene}',
  'falling-letters': 'spread={fallingLettersScene}',
}

// Room for the figures that look out of the button. The button of a scene is 44
// high, so nothing moves when the scenes arrive.
const styles = StyleSheet.create({
  sceneRoom: {
    minHeight: 32 + 44 + 12,
    paddingTop: 32,
    paddingBottom: 12,
  },
})

export function ThemeToggleExamples() {
  const findScene = useAllScenes()

  return (
    <ExampleBoard>
      {SHOWN_SCENE_NAMES.length > 0 && (
        <ExampleGroup note={copy.sceneNote} title={copy.sceneTitle}>
          {SHOWN_SCENE_NAMES.map(function showScene(name) {
            const scene = findScene(name)

            return (
              <ExampleCase
                key={name}
                api={SCENE_APIS[name]}
                name={copy.sceneNames[name]}
                span="half"
              >
                <View style={styles.sceneRoom}>
                  {scene != null && (
                    <PageThemeToggle label={copy.themeLabel} spread={scene} />
                  )}
                </View>
              </ExampleCase>
            )
          })}
        </ExampleGroup>
      )}

      <ExampleGroup note={copy.startNote} title={copy.startTitle}>
        <ExampleCase api={copy.circleApi} name={copy.circleName} span="third">
          <PageThemeToggle label={copy.themeLabel} spread="circle" />
        </ExampleCase>

        <ExampleCase api={copy.softApi} name={copy.softName} span="third">
          <PageThemeToggle label={copy.themeLabel} spread="soft-circle" />
        </ExampleCase>

        <ExampleCase api={copy.fadeApi} name={copy.fadeName} span="third">
          <PageThemeToggle label={copy.themeLabel} spread="fade" />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.timeNote} title={copy.timeTitle}>
        <ExampleCase api={copy.quickApi} name={copy.quickName} span="half">
          <PageThemeToggle
            duration={450}
            label={copy.themeLabel}
            spread="circle"
          />
        </ExampleCase>

        <ExampleCase api={copy.slowApi} name={copy.slowName} span="half">
          <PageThemeToggle
            duration={1600}
            label={copy.themeLabel}
            spread="circle"
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.ownNote} title={copy.ownTitle}>
        <ExampleCase api={copy.ownApi} name={copy.ownName} span="full">
          <ReadingButton />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function ReadingButton() {
  const pageTheme = usePageTheme()

  const { buttonRef, changeTheme, layer } = useThemeSpread({
    colorMode: pageTheme,
    onColorModeChange: storeThemeMode,
    spread: 'circle',
  })

  return (
    <View ref={buttonRef}>
      <Button
        entrance="none"
        label={buttonLabels[pageTheme]}
        onPress={changeTheme}
        variant="outline"
      />
      {layer}
    </View>
  )
}
