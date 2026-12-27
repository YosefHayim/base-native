import { StyleSheet, View } from 'react-native'
import { airCushionScene } from 'touchmade/air-cushion-scene'
import { ballScene } from 'touchmade/ball-scene'
import { Button } from 'touchmade/button'
import { catScene } from 'touchmade/cat-scene'
import { letterScene } from 'touchmade/letter-scene'
import { octopusScene } from 'touchmade/octopus-scene'
import { penguinScene } from 'touchmade/penguin-scene'
import { screwScene } from 'touchmade/screw-scene'
import { signScene } from 'touchmade/sign-scene'
import { skaterScene } from 'touchmade/skater-scene'
import { skeletonScene } from 'touchmade/skeleton-scene'
import { swallowScene } from 'touchmade/swallow-scene'
import { useThemeSpread } from 'touchmade/use-theme-spread'
import { zipScene } from 'touchmade/zip-scene'

import copy from '@/copy/theme-toggle.json'
import { PageThemeToggle } from '@/docs/page-theme-toggle'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { storeThemeMode } from '@/docs/theme-document'
import { usePageTheme } from '@/docs/use-page-theme'

const buttonLabels = { light: copy.ownDark, dark: copy.ownLight }

const SCENE_SAMPLES = [
  {
    scene: skeletonScene,
    name: copy.sceneNames.skeleton,
    api: 'spread={skeletonScene}',
  },
  {
    scene: screwScene,
    name: copy.sceneNames.screw,
    api: 'spread={screwScene}',
  },
  {
    scene: swallowScene,
    name: copy.sceneNames.swallow,
    api: 'spread={swallowScene}',
  },
  {
    scene: airCushionScene,
    name: copy.sceneNames['air-cushion'],
    api: 'spread={airCushionScene}',
  },
  {
    scene: ballScene,
    name: copy.sceneNames.ball,
    api: 'spread={ballScene}',
  },
  {
    scene: zipScene,
    name: copy.sceneNames.zip,
    api: 'spread={zipScene}',
  },
  {
    scene: skaterScene,
    name: copy.sceneNames.skater,
    api: 'spread={skaterScene}',
  },
  {
    scene: catScene,
    name: copy.sceneNames.cat,
    api: 'spread={catScene}',
  },
  {
    scene: penguinScene,
    name: copy.sceneNames.penguin,
    api: 'spread={penguinScene}',
  },
  {
    scene: octopusScene,
    name: copy.sceneNames.octopus,
    api: 'spread={octopusScene}',
  },
  {
    scene: signScene,
    name: copy.sceneNames.sign,
    api: 'spread={signScene}',
  },
  {
    scene: letterScene,
    name: copy.sceneNames.letter,
    api: 'spread={letterScene}',
  },
]

// Room for the figures that look out of the button.
const looks = StyleSheet.create({
  sceneRoom: {
    paddingTop: 32,
    paddingBottom: 12,
  },
})

export function ThemeTogglePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sceneNote} title={copy.sceneTitle}>
        {SCENE_SAMPLES.map(function showScene({ scene, name, api }) {
          return (
            <SampleCase key={api} api={api} name={name} span="half">
              <View style={looks.sceneRoom}>
                <PageThemeToggle label={copy.themeLabel} spread={scene} />
              </View>
            </SampleCase>
          )
        })}
      </SampleGroup>

      <SampleGroup note={copy.startNote} title={copy.startTitle}>
        <SampleCase api={copy.circleApi} name={copy.circleName} span="third">
          <PageThemeToggle label={copy.themeLabel} spread="circle" />
        </SampleCase>

        <SampleCase api={copy.softApi} name={copy.softName} span="third">
          <PageThemeToggle label={copy.themeLabel} spread="soft-circle" />
        </SampleCase>

        <SampleCase api={copy.ringsApi} name={copy.ringsName} span="third">
          <PageThemeToggle label={copy.themeLabel} spread="rings" />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.timeNote} title={copy.timeTitle}>
        <SampleCase api={copy.quickApi} name={copy.quickName} span="half">
          <PageThemeToggle
            duration={450}
            label={copy.themeLabel}
            spread="wave"
          />
        </SampleCase>

        <SampleCase api={copy.slowApi} name={copy.slowName} span="half">
          <PageThemeToggle
            duration={1600}
            label={copy.themeLabel}
            spread="wave"
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.ownNote} title={copy.ownTitle}>
        <SampleCase api={copy.ownApi} name={copy.ownName} span="full">
          <ReadingButton />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function ReadingButton() {
  const pageTheme = usePageTheme()

  const { buttonRef, changeTheme, layer } = useThemeSpread({
    colorMode: pageTheme,
    onColorModeChange: storeThemeMode,
    spread: 'sun',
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
