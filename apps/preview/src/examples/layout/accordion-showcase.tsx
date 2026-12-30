import { StyleSheet, Text, View } from 'react-native'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from 'touchmade/accordion'
import { design } from 'touchmade/design'

import copy from '@/copy/accordion.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function AccordionShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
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

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
