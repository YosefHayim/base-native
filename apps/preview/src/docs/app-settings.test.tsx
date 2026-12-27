import { Button } from 'base-native/button'
import { Calendar } from 'base-native/calendar'
import { createDesign, type Design, joinDesigns } from 'base-native/design'
import {
  DesignProvider,
  prepareDesign,
  prepareLooks,
  useDesign,
  useLooks,
} from 'base-native/design-provider'
import { createLanguage } from 'base-native/language'
import { Leaderboard } from 'base-native/leaderboard'
import { Metric } from 'base-native/metric'
import { PriceTug } from 'base-native/price-tug'
import { SavingsJar } from 'base-native/savings-jar'
import { Text, TextInput } from 'base-native/text'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { TextStyle } from 'react-native'
import { describe, expect, test, vi } from 'vitest'

const popDesign = createDesign({ motion: { entrance: 'pop' } })
const stillDesign = createDesign({ motion: { entrance: 'none' } })
const offDesign = createDesign({ motion: { entrance: 'pop', speed: 'off' } })
const rollDesign = createDesign({ motion: { numbers: 'roll' } })
const quietNumbersDesign = createDesign({ motion: { numbers: 'none' } })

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

function movesInAsTheDesignSays() {
  const popping = writeScreen(
    <DesignProvider design={popDesign}>
      <Button label="Pay" />
    </DesignProvider>,
  )
  const still = writeScreen(
    <DesignProvider design={stillDesign}>
      <Button label="Pay" />
    </DesignProvider>,
  )

  expect(popping).toContain('scale(0.6)')
  expect(still).not.toContain('opacity:0')
}

function listensToTheControlFirst() {
  const button = writeScreen(
    <DesignProvider design={popDesign}>
      <Button entrance="drop" label="Pay" />
    </DesignProvider>,
  )
  const metric = writeScreen(
    <DesignProvider design={rollDesign}>{showMetric('none')}</DesignProvider>,
  )

  expect(button).toContain('translateY(-28px)')
  expect(button).not.toContain('scale(0.6)')
  expect(metric).not.toContain('aria-hidden')
}

function turnsMotionOff() {
  const button = writeScreen(
    <DesignProvider design={offDesign}>
      <Button entrance="bounce" label="Pay" />
    </DesignProvider>,
  )

  // Only the fade is left, as with less motion on the phone.
  expect(button).toContain('opacity:0')
  expect(button).not.toContain('scale')
  expect(button).not.toContain('translate')
}

function rollsEveryNumber() {
  const plain = writeScreen(showMetric())
  const rolling = writeScreen(
    <DesignProvider design={rollDesign}>{showMetric()}</DesignProvider>,
  )

  expect(plain).not.toContain('aria-hidden')
  expect(rolling).toContain('aria-hidden')
}

function stopsANumberThatUsuallyMoves() {
  const jar = <SavingsJar label="Holiday" max={2000} value={1240} />
  const usual = writeScreen(jar)
  const quiet = writeScreen(
    <DesignProvider design={quietNumbersDesign}>{jar}</DesignProvider>,
  )

  expect(usual).toContain('aria-hidden')
  expect(quiet).not.toContain('aria-hidden')
  expect(quiet).toContain('>1,240<')
}

function writesAmountsInTheLanguage() {
  const screen = writeScreen(
    <DesignProvider language={german} design={quietNumbersDesign}>
      <SavingsJar label="Holiday" max={2000} value={1240} />
      <PriceTug currency="€" step={1} theirPrice={1900} yourPrice={1500} />
      <Leaderboard
        label="Week"
        layout="list"
        players={[{ id: 'noa', name: 'Noa', points: 9200 }]}
      />
    </DesignProvider>,
  )

  expect(screen).toContain('1.240')
  expect(screen).toContain('€1.700')
  expect(screen).toContain('9.200')
}

function speaksTheLanguage() {
  const calendar = <Calendar defaultMonth={new Date(2024, 2, 1)} />
  const spoken = writeScreen(
    <DesignProvider language={german}>{calendar}</DesignProvider>,
  )
  const withOwnWord = writeScreen(
    <DesignProvider language={german}>
      <Calendar
        defaultMonth={new Date(2024, 2, 1)}
        labels={{ nextMonth: 'Weiter' }}
      />
    </DesignProvider>,
  )

  expect(spoken).toContain('Nächster Monat')
  expect(spoken).toContain('März 2024')
  expect(withOwnWord).toContain('Weiter')
  expect(withOwnWord).not.toContain('Nächster Monat')
}

function takesOverFromTheProviderOutside() {
  const inside = writeScreen(
    <DesignProvider language={german} design={popDesign}>
      <DesignProvider design={rollDesign}>
        <Button label="Pay" />
        <Calendar defaultMonth={new Date(2024, 2, 1)} />
      </DesignProvider>
    </DesignProvider>,
  )

  expect(inside).toContain('scale(0.6)')
  expect(inside).toContain('März 2024')
}

// Real colors would show a dark reader a light part, until the code runs.
function keepsTheNamedColors() {
  const inside = writeScreen(
    <DesignProvider design={popDesign}>
      <DesignProvider language={german}>
        <PageColor />
      </DesignProvider>
    </DesignProvider>,
  )

  expect(inside).toContain('var(--bn-foreground)')
}

function PageColor() {
  const { foreground } = useDesign()

  return <Text>{foreground}</Text>
}

const describeLooks = vi.fn(function describeCorner(design: Design) {
  return { corner: design.radiusMedium }
})

function Corner() {
  const { corner } = useLooks(describeLooks)

  return <Text>{corner}</Text>
}

// A style that is only made while drawing is missing from such a page.
function hasEveryStyleBeforeDrawing() {
  const partDesign = createDesign({ corners: 'round' })

  prepareLooks(describeLooks)
  prepareDesign(joinDesigns(popDesign, partDesign))
  describeLooks.mockClear()

  const page = writeScreen(
    <DesignProvider design={popDesign}>
      <DesignProvider design={partDesign}>
        <Corner />
      </DesignProvider>
    </DesignProvider>,
  )

  expect(page).toContain(String(partDesign.light.radiusMedium))
  expect(describeLooks).not.toHaveBeenCalled()
}

function writeText(design: ReturnType<typeof createDesign>, text: ReactNode) {
  return writeScreen(<DesignProvider design={design}>{text}</DesignProvider>)
}

function writesInTheFont() {
  const interDesign = createDesign({ font: 'Inter' })

  expect(writeText(interDesign, <Text>Pay</Text>)).toContain(
    'font-family:Inter',
  )
  expect(writeText(interDesign, <TextInput />)).toContain('font-family:Inter')
  expect(writeText(interDesign, <Text style={codeLook}>Pay</Text>)).toContain(
    'font-family:Menlo',
  )
}

function picksTheFileOfTheWeight() {
  const filesDesign = createDesign({ font: fontFiles })
  const semibold = writeText(filesDesign, <Text style={semiboldLook}>Pay</Text>)

  expect(semibold).toContain('font-family:Inter_600SemiBold')
  expect(semibold).not.toContain('font-weight')
  expect(writeText(filesDesign, <Text>Pay</Text>)).toContain('Inter_400Regular')
}

function keepsBoldAroundAWord() {
  const filesDesign = createDesign({ font: fontFiles })
  const words = writeText(
    filesDesign,
    <Text style={boldLook}>
      Pay <Text>now</Text>
    </Text>,
  )

  expect(words).toContain('Inter_700Bold')
  expect(words).not.toContain('Inter_400Regular')
}

describe('settings for the whole app', function describeAppSettings() {
  test('an app that sets nothing moves in as before', movesInAsBefore)
  test('controls move in as the design says', movesInAsTheDesignSays)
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
    'a page built ahead of time has the styles of a design inside a design',
    hasEveryStyleBeforeDrawing,
  )
  test('text and fields are written in the font', writesInTheFont)
  test('a font with files uses the file of the weight', picksTheFileOfTheWeight)
  test('a word in a bold line stays bold', keepsBoldAroundAWord)
})
