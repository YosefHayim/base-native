import { Button } from 'base-native/button'
import { Calendar } from 'base-native/calendar'
import { createLanguage } from 'base-native/language'
import { Leaderboard } from 'base-native/leaderboard'
import { Metric } from 'base-native/metric'
import { PriceTug } from 'base-native/price-tug'
import { SavingsJar } from 'base-native/savings-jar'
import { Text, TextInput } from 'base-native/text'
import { createTheme, joinThemes, type Theme } from 'base-native/theme'
import {
  prepareLooks,
  prepareTheme,
  ThemeProvider,
  useLooks,
  useTheme,
} from 'base-native/theme-provider'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { TextStyle } from 'react-native'
import { describe, expect, test, vi } from 'vitest'

const popTheme = createTheme({ motion: { entrance: 'pop' } })
const stillTheme = createTheme({ motion: { entrance: 'none' } })
const offTheme = createTheme({ motion: { entrance: 'pop', speed: 'off' } })
const rollTheme = createTheme({ motion: { numbers: 'roll' } })
const quietNumbersTheme = createTheme({ motion: { numbers: 'none' } })

const fontFiles = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
}

// Not from StyleSheet.create, which writes class names instead of the style.
const codeLook: TextStyle = { fontFamily: 'Menlo' }
const semiboldLook: TextStyle = { fontWeight: '600' }
const boldLook: TextStyle = { fontWeight: '700' }

const german = createLanguage({
  locale: 'de-DE',
  weekStartsOn: 'monday',
  words: { calendar: { nextMonth: 'Nächster Monat' } },
})

// The page a server sends shows the first moment of every movement.
function writeScreen(screen: ReactNode) {
  return renderToStaticMarkup(screen)
}

function showMetric(numberEffect?: 'none' | 'roll') {
  return (
    <Metric
      change={null}
      figure="1240"
      label="Paid today"
      line={null}
      mark={null}
      menu={null}
      {...(numberEffect != null && { numberEffect })}
    />
  )
}

function movesInAsBefore() {
  expect(writeScreen(<Button label="Pay" />)).toContain('translateY(8px)')
}

function movesInAsTheThemeSays() {
  const popping = writeScreen(
    <ThemeProvider theme={popTheme}>
      <Button label="Pay" />
    </ThemeProvider>,
  )
  const still = writeScreen(
    <ThemeProvider theme={stillTheme}>
      <Button label="Pay" />
    </ThemeProvider>,
  )

  expect(popping).toContain('scale(0.6)')
  expect(still).not.toContain('opacity:0')
}

function listensToTheControlFirst() {
  const button = writeScreen(
    <ThemeProvider theme={popTheme}>
      <Button entrance="drop" label="Pay" />
    </ThemeProvider>,
  )
  const metric = writeScreen(
    <ThemeProvider theme={rollTheme}>{showMetric('none')}</ThemeProvider>,
  )

  expect(button).toContain('translateY(-28px)')
  expect(button).not.toContain('scale(0.6)')
  expect(metric).not.toContain('aria-hidden')
}

function turnsMotionOff() {
  const button = writeScreen(
    <ThemeProvider theme={offTheme}>
      <Button entrance="bounce" label="Pay" />
    </ThemeProvider>,
  )

  // Only the fade is left, as with less motion on the phone.
  expect(button).toContain('opacity:0')
  expect(button).not.toContain('scale')
  expect(button).not.toContain('translate')
}

function rollsEveryNumber() {
  const plain = writeScreen(showMetric())
  const rolling = writeScreen(
    <ThemeProvider theme={rollTheme}>{showMetric()}</ThemeProvider>,
  )

  expect(plain).not.toContain('aria-hidden')
  expect(rolling).toContain('aria-hidden')
}

function stopsANumberThatUsuallyMoves() {
  const jar = <SavingsJar label="Holiday" max={2000} value={1240} />
  const usual = writeScreen(jar)
  const quiet = writeScreen(
    <ThemeProvider theme={quietNumbersTheme}>{jar}</ThemeProvider>,
  )

  expect(usual).toContain('aria-hidden')
  expect(quiet).not.toContain('aria-hidden')
  expect(quiet).toContain('>1,240<')
}

function writesAmountsInTheLanguage() {
  const screen = writeScreen(
    <ThemeProvider language={german} theme={quietNumbersTheme}>
      <SavingsJar label="Holiday" max={2000} value={1240} />
      <PriceTug currency="€" step={1} theirPrice={1900} yourPrice={1500} />
      <Leaderboard
        label="Week"
        layout="list"
        players={[{ id: 'noa', name: 'Noa', points: 9200 }]}
      />
    </ThemeProvider>,
  )

  expect(screen).toContain('1.240')
  expect(screen).toContain('€1.700')
  expect(screen).toContain('9.200')
}

function speaksTheLanguage() {
  const calendar = <Calendar defaultMonth={new Date(2024, 2, 1)} />
  const spoken = writeScreen(
    <ThemeProvider language={german}>{calendar}</ThemeProvider>,
  )
  const withOwnWord = writeScreen(
    <ThemeProvider language={german}>
      <Calendar
        defaultMonth={new Date(2024, 2, 1)}
        labels={{ nextMonth: 'Weiter' }}
      />
    </ThemeProvider>,
  )

  expect(spoken).toContain('Nächster Monat')
  expect(spoken).toContain('März 2024')
  expect(withOwnWord).toContain('Weiter')
  expect(withOwnWord).not.toContain('Nächster Monat')
}

function takesOverFromTheProviderOutside() {
  const inside = writeScreen(
    <ThemeProvider language={german} theme={popTheme}>
      <ThemeProvider theme={rollTheme}>
        <Button label="Pay" />
        <Calendar defaultMonth={new Date(2024, 2, 1)} />
      </ThemeProvider>
    </ThemeProvider>,
  )

  expect(inside).toContain('scale(0.6)')
  expect(inside).toContain('März 2024')
}

// Real colors would show a dark reader a light part, until the code runs.
function keepsTheNamedColors() {
  const inside = writeScreen(
    <ThemeProvider theme={popTheme}>
      <ThemeProvider language={german}>
        <PageColor />
      </ThemeProvider>
    </ThemeProvider>,
  )

  expect(inside).toContain('var(--bn-foreground)')
}

function PageColor() {
  const { foreground } = useTheme()

  return <Text>{foreground}</Text>
}

const describeLooks = vi.fn(function describeCorner(theme: Theme) {
  return { corner: theme.radiusMedium }
})

function Corner() {
  const { corner } = useLooks(describeLooks)

  return <Text>{corner}</Text>
}

// A style that is only made while drawing is missing from such a page.
function hasEveryStyleBeforeDrawing() {
  const partTheme = createTheme({ corners: 'round' })

  prepareLooks(describeLooks)
  prepareTheme(joinThemes(popTheme, partTheme))
  describeLooks.mockClear()

  const page = writeScreen(
    <ThemeProvider theme={popTheme}>
      <ThemeProvider theme={partTheme}>
        <Corner />
      </ThemeProvider>
    </ThemeProvider>,
  )

  expect(page).toContain(String(partTheme.light.radiusMedium))
  expect(describeLooks).not.toHaveBeenCalled()
}

function writeText(theme: ReturnType<typeof createTheme>, text: ReactNode) {
  return writeScreen(<ThemeProvider theme={theme}>{text}</ThemeProvider>)
}

function writesInTheFont() {
  const interTheme = createTheme({ font: 'Inter' })

  expect(writeText(interTheme, <Text>Pay</Text>)).toContain('font-family:Inter')
  expect(writeText(interTheme, <TextInput />)).toContain('font-family:Inter')
  expect(writeText(interTheme, <Text style={codeLook}>Pay</Text>)).toContain(
    'font-family:Menlo',
  )
}

function picksTheFileOfTheWeight() {
  const filesTheme = createTheme({ font: fontFiles })
  const semibold = writeText(filesTheme, <Text style={semiboldLook}>Pay</Text>)

  expect(semibold).toContain('font-family:Inter_600SemiBold')
  expect(semibold).not.toContain('font-weight')
  expect(writeText(filesTheme, <Text>Pay</Text>)).toContain('Inter_400Regular')
}

function keepsBoldAroundAWord() {
  const filesTheme = createTheme({ font: fontFiles })
  const words = writeText(
    filesTheme,
    <Text style={boldLook}>
      Pay <Text>now</Text>
    </Text>,
  )

  expect(words).toContain('Inter_700Bold')
  expect(words).not.toContain('Inter_400Regular')
}

describe('settings for the whole app', function describeAppSettings() {
  test('an app that sets nothing moves in as before', movesInAsBefore)
  test('controls move in as the theme says', movesInAsTheThemeSays)
  test('a setting on one control wins', listensToTheControlFirst)
  test('speed off wins over the entrance of a control', turnsMotionOff)
  test('one line moves every number', rollsEveryNumber)
  test(
    'a number that usually moves stands still when the app says so',
    stopsANumberThatUsuallyMoves,
  )
  test('controls speak the language of the app', speaksTheLanguage)
  test(
    'amounts and points are written in the language of the app',
    writesAmountsInTheLanguage,
  )
  test(
    'a provider inside another one takes over the rest',
    takesOverFromTheProviderOutside,
  )
  test(
    'a provider with only a language keeps the colors of the page',
    keepsTheNamedColors,
  )
  test(
    'a page built ahead of time has the styles of a theme inside a theme',
    hasEveryStyleBeforeDrawing,
  )
  test('text and fields are written in the font', writesInTheFont)
  test('a font with files uses the file of the weight', picksTheFileOfTheWeight)
  test('a word in a bold line stays bold', keepsBoldAroundAWord)
})
