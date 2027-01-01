import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/tabs.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

interface RecipePart {
  name: string
  label: string
  lines: readonly string[]
}

export function TabsShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.summary}>{copy.showcaseSummary}</Text>
      </View>

      <Tabs defaultValue="ingredients" entrance="none" swipeable={true}>
        <TabsList style={styles.list}>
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
    <TabsContent key={part.name} style={styles.panel} value={part.name}>
      {part.lines.map(showLine)}
    </TabsContent>
  )
}

function showLine(line: string, position: number) {
  const hasLineAbove = position > 0

  return (
    <Text key={line} style={[styles.line, hasLineAbove && styles.lineAbove]}>
      {line}
    </Text>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 2,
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
