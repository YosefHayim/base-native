import { Button } from 'base-native/button'
import { useThemeSpread } from 'base-native/use-theme-spread'
import { View } from 'react-native'

import copy from '@/copy/theme-toggle.json'
import { PageThemeToggle } from '@/docs/page-theme-toggle'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { storeThemeMode } from '@/docs/theme-document'
import { usePageTheme } from '@/docs/use-page-theme'

const buttonLabels = { light: copy.ownDark, dark: copy.ownLight }

export function ThemeTogglePreview() {
  return (
    <SampleBoard>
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
