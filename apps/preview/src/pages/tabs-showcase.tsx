import { design } from 'base-native/design'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'base-native/tabs'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/tabs.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface RecipePart {
  name: string
  label: string
  lines: readonly string[]
}

export function TabsShowcase() {
  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.summary}>{copy.showcaseSummary}</Text>
      </View>

      <Tabs defaultValue="ingredients" entrance="none" swipeable={true}>
        <TabsList style={looks.list}>
          {copy.showcaseParts.map(showTrigger)}
        </TabsList>

        {copy.showcaseParts.map(showPanel)}
      </Tabs>
    </ShowcaseSheet>
  )
}

function showTrigger(part: RecipePart) {
  return (
    <TabsTrigger key={part.name} value={part.name}>
      {part.label}
    </TabsTrigger>
  )
}

function showPanel(part: RecipePart) {
  return (
    <TabsContent key={part.name} style={looks.panel} value={part.name}>
      {part.lines.map(showLine)}
    </TabsContent>
  )
}

function showLine(line: string, position: number) {
  const hasLineAbove = position > 0

  return (
    <Text key={line} style={[looks.line, hasLineAbove && looks.lineAbove]}>
      {line}
    </Text>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  summary: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  list: {
    alignSelf: 'stretch',
  },
  panel: {
    minHeight: 132,
    paddingTop: 4,
  },
  line: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 22,
    paddingVertical: 8,
  },
  lineAbove: {
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
})
