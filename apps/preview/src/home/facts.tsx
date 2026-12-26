import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/home.json'
import { docsColors } from '@/docs/docs-colors'
import { WindowBox } from '@/docs/window-box'
import type { WindowLook } from '@/docs/window-look'

import { FrontSection } from './front-section'
import { narrowWindow } from './window-widths'

export function Facts() {
  return (
    <FrontSection
      name="facts"
      title={copy.factsTitle}
      titleEnd={copy.factsTitleEnd}
    >
      <View role="list" style={looks.facts}>
        {copy.facts.map(function showFact(fact, position) {
          return (
            <WindowBox
              key={fact.title}
              id={`front-fact-${position}`}
              role="listitem"
              style={looks.cell}
              windowLooks={cellLooks}
            >
              <View style={looks.fact}>
                <Text style={looks.title}>{fact.title}</Text>
                <Text style={looks.line}>{fact.line}</Text>
              </View>
            </WindowBox>
          )
        })}
      </View>
    </FrontSection>
  )
}

const halfGap = 20

const looks = StyleSheet.create({
  facts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 40,
    marginHorizontal: -halfGap,
  },
  cell: {
    width: '33.333%',
    paddingHorizontal: halfGap,
  },
  fact: {
    gap: 6,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  title: {
    color: theme.foreground,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.16,
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 15,
    lineHeight: 23,
  },
})

const cellLooks: WindowLook[] = [
  { below: narrowWindow, look: { width: '100%' } },
]
