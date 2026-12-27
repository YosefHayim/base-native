import type { Meta, StoryObj } from '@storybook/react-native'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from 'base-native/accordion'
import { design } from 'base-native/design'
import { StyleSheet } from 'react-native'
import { expect } from 'storybook/test'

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

function AccordionStorySection({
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
    <AccordionStorySection
      key={section.sectionKey}
      body={section.body}
      sectionKey={section.sectionKey}
      title={section.title}
    />
  )
}

function AccordionStory() {
  return (
    <Accordion
      collapsible
      defaultValue={copy.firstSectionKey}
      style={looks.accordion}
      type="single"
    >
      {ACCORDION_SECTIONS.map(showAccordionSection)}
    </Accordion>
  )
}

const looks = StyleSheet.create({
  accordion: {
    maxWidth: design.dialogMaxWidth,
  },
})

const meta = {
  title: 'Accordion',
  component: AccordionStory,
} satisfies Meta<typeof AccordionStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function namesTheReturnsSection(accessibleName: string) {
  return accessibleName.includes(copy.secondTitle)
}

async function openReturns({ canvas, userEvent }: PlayStep) {
  const returns = canvas.getByRole('button', { name: namesTheReturnsSection })

  await userEvent.click(returns)

  const returnsBody = await canvas.findByText(copy.secondBody)

  await expect(returnsBody).toBeVisible()
}

export const Open: Story = {
  play: openReturns,
}
