import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from 'base-native/accordion'
import { design } from 'base-native/design'
import { StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/accordion.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface AccordionSectionCopy {
  detail: string
  sectionKey: string
  title: string
}

const ACCORDION_SECTIONS: readonly AccordionSectionCopy[] = [
  {
    detail: copy.firstBody,
    sectionKey: copy.firstSectionKey,
    title: copy.firstTitle,
  },
  {
    detail: copy.secondBody,
    sectionKey: copy.secondSectionKey,
    title: copy.secondTitle,
  },
]

type AccordionKind = 'single' | 'multiple'

interface AccordionCase {
  api: string
  id: string
  kind: AccordionKind
  name: string
}

const ACCORDION_CASES: readonly AccordionCase[] = [
  {
    api: copy.singleApi,
    id: 'single',
    kind: 'single',
    name: copy.singleName,
  },
  {
    api: copy.multipleApi,
    id: 'multiple',
    kind: 'multiple',
    name: copy.multipleName,
  },
]

function AccordionSection({ detail, sectionKey, title }: AccordionSectionCopy) {
  return (
    <AccordionItem value={sectionKey}>
      <AccordionTrigger>{title}</AccordionTrigger>
      <AccordionContent>{detail}</AccordionContent>
    </AccordionItem>
  )
}

function showAccordionSection(section: AccordionSectionCopy) {
  return (
    <AccordionSection
      key={section.sectionKey}
      detail={section.detail}
      sectionKey={section.sectionKey}
      title={section.title}
    />
  )
}

interface AccordionSampleProps {
  kind: AccordionKind
}

function AccordionSample({ kind }: AccordionSampleProps) {
  const isMultiple = kind == 'multiple'

  if (isMultiple) {
    return (
      <View style={looks.multiple}>
        <Text style={looks.caption}>{copy.severalOpen}</Text>

        <Accordion
          defaultValue={[copy.firstSectionKey, copy.secondSectionKey]}
          entrance="none"
          type="multiple"
        >
          {ACCORDION_SECTIONS.map(showAccordionSection)}
        </Accordion>
      </View>
    )
  }

  return (
    <Accordion
      collapsible
      defaultValue={copy.firstSectionKey}
      entrance="none"
      type="single"
    >
      {ACCORDION_SECTIONS.map(showAccordionSection)}
    </Accordion>
  )
}

function showAccordionCase(accordionCase: AccordionCase) {
  return (
    <SampleCase
      key={accordionCase.id}
      api={accordionCase.api}
      name={accordionCase.name}
      span="half"
    >
      <AccordionSample kind={accordionCase.kind} />
    </SampleCase>
  )
}

export function AccordionPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sectionsNote} title={copy.sectionsTitle}>
        {ACCORDION_CASES.map(showAccordionCase)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  multiple: {
    width: '100%',
    gap: design.captionGap,
  },
  caption: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
