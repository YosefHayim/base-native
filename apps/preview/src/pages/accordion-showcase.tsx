import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from 'base-native/accordion'
import { design } from 'base-native/design'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/accordion.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function AccordionShowcase() {
  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <Accordion collapsible defaultValue="Water" entrance="none" type="single">
        {copy.showcaseSections.map(showSection)}
      </Accordion>
    </ShowcaseSheet>
  )
}

function showSection(section: { title: string; body: string }) {
  return (
    <AccordionItem key={section.title} value={section.title}>
      <AccordionTrigger>{section.title}</AccordionTrigger>
      <AccordionContent>{section.body}</AccordionContent>
    </AccordionItem>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
