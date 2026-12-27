import { type AppDesign, design } from 'base-native/design'
import { useReducer } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/home.json'
import { WindowBox } from '@/docs/window-box'
import type { WindowLook } from '@/docs/window-look'
import type { DesignChoices } from './design-bar'
import { FactFrame } from './fact-frame'
import { licenseScene } from './fact-license'
import { lightAndDarkScene } from './fact-light-and-dark'
import { emptyLine, moveLine } from './fact-line'
import { plainStylesScene } from './fact-plain-styles'
import { reducedMotionScene } from './fact-reduced-motion'
import { screenReaderScene } from './fact-screen-reader'
import { typesAndTestsScene } from './fact-types-and-tests'
import { FrontSection } from './front-section'
import { ShownDesign } from './shown-design'
import { mediumWindow, narrowWindow } from './window-widths'

interface FactsProps {
  choices: DesignChoices
  shownDesign: AppDesign
}

// In the order of the facts in home.json.
const scenes = [
  screenReaderScene,
  reducedMotionScene,
  lightAndDarkScene,
  plainStylesScene,
  typesAndTestsScene,
  licenseScene,
]

export function Facts({ choices, shownDesign }: FactsProps) {
  const [line, tellLine] = useReducer(moveLine, emptyLine)

  return (
    <FrontSection
      name="facts"
      title={copy.factsTitle}
      titleEnd={copy.factsTitleEnd}
    >
      <WindowBox
        id="front-facts-list"
        role="list"
        style={looks.facts}
        windowLooks={listLooks}
      >
        {scenes.map(function showFact(scene, position) {
          const fact = copy.facts[position]

          if (fact == null) {
            return null
          }

          return (
            <WindowBox
              key={fact.title}
              id={`front-fact-${position}`}
              role="listitem"
              style={looks.cell}
              windowLooks={cellLooks}
            >
              <ShownDesign design={shownDesign}>
                <FactFrame
                  choices={choices}
                  isPlaying={line.playing.includes(position)}
                  position={position}
                  scene={scene}
                  onEvent={tellLine}
                />
              </ShownDesign>

              <Text style={looks.title}>{fact.title}</Text>
              <Text style={looks.line}>{fact.line}</Text>
            </WindowBox>
          )
        })}
      </WindowBox>
    </FrontSection>
  )
}

const halfGap = 14

const looks = StyleSheet.create({
  facts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 52,
    marginHorizontal: -halfGap,
  },
  cell: {
    width: '33.333%',
    paddingHorizontal: halfGap,
  },
  title: {
    marginTop: 20,
    color: design.foreground,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.16,
  },
  line: {
    maxWidth: 350,
    marginTop: 6,
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 23,
  },
})

const listLooks: WindowLook[] = [{ below: narrowWindow, look: { rowGap: 36 } }]

const cellLooks: WindowLook[] = [
  { below: mediumWindow, look: { width: '50%' } },
  { below: narrowWindow, look: { width: '100%' } },
]
