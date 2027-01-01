import { type PropsWithChildren, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Calendar } from 'touchmade/calendar'
import { createDesign } from 'touchmade/design'
import { DesignProvider, useDesign } from 'touchmade/design-provider'
import { type Direction, DirectionProvider } from 'touchmade/direction'
import { createLanguage, type Language } from 'touchmade/language'
import type { ThemeMode } from 'touchmade/theme-toggle'

import copy from '@/copy/why.json'
import { readLanguageChoices } from '@/design-editor/languages'
import { Segments } from '@/docs/component-page/segments'
import { GuideScene } from '@/docs/guide/guide-scene'
import { docsColors } from '@/docs/theme/docs-colors'
import { usePageTheme } from '@/docs/theme/use-page-theme'

type Visitor = 'london' | 'tel-aviv' | 'at-night'

const words = copy.finished
const plainDesign = createDesign()

const visitorSegments = [
  { name: 'london', label: words.visitors.london },
  { name: 'tel-aviv', label: words.visitors.telAviv },
  { name: 'at-night', label: words.visitors.atNight },
] as const

const english = createLanguage({ locale: 'en-GB', weekStartsOn: 'monday' })
const hebrew = createLanguage(readLanguageChoices('hebrew') ?? {})

interface VisitorPhone {
  language: Language
  direction: Direction
  colorMode: ThemeMode
}

function describePhone(visitor: Visitor, pageTheme: ThemeMode): VisitorPhone {
  switch (visitor) {
    case 'london':
      return { language: english, direction: 'ltr', colorMode: pageTheme }

    case 'tel-aviv':
      return { language: hebrew, direction: 'rtl', colorMode: pageTheme }

    case 'at-night':
      return { language: english, direction: 'ltr', colorMode: 'dark' }
  }
}

// The three people of the story open the same calendar.
export function TravellingCalendar() {
  const pageTheme = usePageTheme()
  const [visitor, setVisitor] = useState<Visitor>('london')
  const [chosenDay, setChosenDay] = useState(new Date(2027, 0, 14))
  const phone = describePhone(visitor, pageTheme)

  return (
    <GuideScene
      caption={words.caption}
      href="/components/calendar"
      id="why-date"
    >
      <DesignProvider
        colorMode={phone.colorMode}
        design={plainDesign}
        language={phone.language}
      >
        <DirectionProvider direction={phone.direction}>
          <CalendarSheet>
            <Calendar
              entrance="none"
              value={chosenDay}
              onValueChange={setChosenDay}
            />
          </CalendarSheet>
        </DirectionProvider>
      </DesignProvider>

      <View>
        <Segments
          chosen={visitor}
          hasLabels={true}
          isRadioGroup={true}
          label={words.chooseVisitor}
          segments={visitorSegments}
          onChoose={setVisitor}
        />
      </View>
    </GuideScene>
  )
}

// Takes the color of the phone it's on, which can be dark on a light page.
function CalendarSheet({ children }: PropsWithChildren) {
  const { background, border } = useDesign()

  return (
    <View
      style={[
        styles.sheet,
        { backgroundColor: background, borderColor: border },
      ]}
    >
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  sheet: {
    alignSelf: 'center',
    // Six weeks fit, so the choice under it stays in its place.
    minHeight: 330,
    padding: 18,
    borderWidth: 1,
    borderRadius: 24,
    borderCurve: 'continuous',
    boxShadow: docsColors.sheetShadow,
  },
})
