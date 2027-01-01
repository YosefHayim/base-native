import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DatePicker } from 'touchmade/date-picker'
import { DesignProvider } from 'touchmade/design-provider'
import { ImageViewer } from 'touchmade/image-viewer'
import { createLanguage } from 'touchmade/language'
import { WheelPicker, type WheelPickerWords } from 'touchmade/wheel-picker'
import { describe, expect, test } from 'vitest'

import viewerCopy from '@/components/media/image-viewer/words.json'

const german = createLanguage({
  locale: 'de-DE',
  weekStartsOn: 'monday',
  words: {
    shared: { close: 'Schließen', cancel: 'Abbrechen' },
    datePicker: { placeholder: 'Tag wählen' },
    imageViewer: { zoomIn: 'Vergrößern' },
    wheelPicker: { confirm: 'Bestätigen' },
  },
})

const minutes = [{ id: 'minute', choices: [{ id: '05', label: '05' }] }]

function writeScreen(screen: ReactNode) {
  return renderToStaticMarkup(screen)
}

function writeInGerman(screen: ReactNode) {
  return writeScreen(
    <DesignProvider language={german}>{screen}</DesignProvider>,
  )
}

function showWheel(words?: Partial<WheelPickerWords>) {
  return (
    <WheelPicker
      columns={minutes}
      defaultOpen
      entrance="none"
      {...(words != null && { words })}
    />
  )
}

const viewer = (
  <ImageViewer
    entrance="none"
    open
    pictures={viewerCopy.pictures}
    stage="frame"
  />
)

describe('the words of the date picker', function describeDatePicker() {
  test('it works in English without any words', function needsNoWords() {
    expect(writeScreen(<DatePicker />)).toContain('Pick a day')
  })

  test('one word can change, and the others stay', function changesOneWord() {
    const screen = writeScreen(
      <DatePicker mode="date-time" words={{ placeholder: 'Any day' }} />,
    )

    expect(screen).toContain('Any day')
    expect(screen).toContain('Time')
  })

  test('it speaks the language of the app', function followsTheApp() {
    expect(writeInGerman(<DatePicker />)).toContain('Tag wählen')
  })
})

describe('the words of the image viewer', function describeImageViewer() {
  test('it works in English without any words', function needsNoWords() {
    const screen = writeScreen(viewer)

    expect(screen).toContain('Zoom in')
    expect(screen).toContain('Close')
  })

  test('one word can change, and the others stay', function changesOneWord() {
    const screen = writeScreen(
      <ImageViewer
        entrance="none"
        open
        pictures={viewerCopy.pictures}
        stage="frame"
        words={{ zoomIn: 'Bigger' }}
      />,
    )

    expect(screen).toContain('Bigger')
    expect(screen).not.toContain('Zoom in')
    expect(screen).toContain('Zoom out')
  })

  test('it speaks the language of the app', function followsTheApp() {
    const screen = writeInGerman(viewer)

    expect(screen).toContain('Vergrößern')
    expect(screen).toContain('Schließen')
  })
})

describe('the words of the wheel picker', function describeWheelPicker() {
  test('it works in English without any words', function needsNoWords() {
    const screen = writeScreen(showWheel())

    expect(screen).toContain('Cancel')
    expect(screen).toContain('Confirm')
  })

  test('one word can change, and the others stay', function changesOneWord() {
    const screen = writeScreen(showWheel({ confirm: 'Take it' }))

    expect(screen).toContain('Take it')
    expect(screen).toContain('Cancel')
  })

  test('it speaks the language of the app', function followsTheApp() {
    const screen = writeInGerman(showWheel())

    expect(screen).toContain('Bestätigen')
    expect(screen).toContain('Abbrechen')
  })
})
