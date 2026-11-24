import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from 'base-native/accordion'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/accordion.json'

interface AccordionSectionCopy {
  body: string
  sectionKey: string
  title: string
}

const ACCORDION_SECTIONS: readonly AccordionSectionCopy[] = [
  {
    body: copy.firstBody,
    sectionKey: copy.firstSectionKey,
    title: copy.firstTitle,
  },
  {
    body: copy.secondBody,
    sectionKey: copy.secondSectionKey,
    title: copy.secondTitle,
  },
]

function AccordionPreviewSection({
  body,
  sectionKey,
  title,
}: AccordionSectionCopy) {
  return (
    <AccordionItem value={sectionKey}>
      <AccordionTrigger>{title}</AccordionTrigger>
      <AccordionContent>{body}</AccordionContent>
    </AccordionItem>
  )
}

function showAccordionSection(section: AccordionSectionCopy) {
  return (
    <AccordionPreviewSection
      key={section.sectionKey}
      body={section.body}
      sectionKey={section.sectionKey}
      title={section.title}
    />
  )
}

const previewMaxWidth = 560

export function AccordionPreview() {
  return (
    <View style={looks.stack}>
      <Accordion
        collapsible
        defaultValue={copy.firstSectionKey}
        style={looks.accordion}
        type="single"
      >
        {ACCORDION_SECTIONS.map(showAccordionSection)}
      </Accordion>

      <Text style={looks.caption}>{copy.severalOpen}</Text>

      <Accordion
        defaultValue={[copy.firstSectionKey, copy.secondSectionKey]}
        style={looks.accordion}
        type="multiple"
      >
        {ACCORDION_SECTIONS.map(showAccordionSection)}
      </Accordion>
    </View>
  )
}

const looks = StyleSheet.create({
  stack: {
    width: '100%',
    maxWidth: previewMaxWidth,
    gap: theme.dialogGap,
  },
  accordion: {
    width: '100%',
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
