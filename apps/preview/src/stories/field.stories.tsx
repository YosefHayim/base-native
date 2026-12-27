import type { Meta, StoryObj } from '@storybook/react-native'
import { design } from 'base-native/design'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from 'base-native/field'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/field.json'

const fieldErrors = [{ message: copy.fieldError }]

const FIELD_SAMPLES = [
  {
    id: 'vertical',
    caption: copy.verticalCaption,
    orientation: 'vertical',
  },
  {
    id: 'horizontal',
    caption: copy.horizontalCaption,
    orientation: 'horizontal',
  },
  {
    id: 'responsive',
    caption: copy.responsiveCaption,
    orientation: 'responsive',
  },
] as const

type FieldSample = (typeof FIELD_SAMPLES)[number]

function showFieldSample(sample: FieldSample) {
  return (
    <View key={sample.id} style={looks.sample}>
      <Text style={looks.caption}>{sample.caption}</Text>
      <Field invalid orientation={sample.orientation} style={looks.field}>
        <FieldLabel>{copy.fieldLabel}</FieldLabel>
        <FieldDescription>{copy.fieldDescription}</FieldDescription>
        <FieldError errors={fieldErrors} />
      </Field>
    </View>
  )
}

function FieldStory() {
  return <View style={looks.stack}>{FIELD_SAMPLES.map(showFieldSample)}</View>
}

const meta = {
  title: 'Field',
  component: FieldStory,
} satisfies Meta<typeof FieldStory>

export default meta

type Story = StoryObj<typeof meta>

export const Orientations: Story = {}

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    maxWidth: design.dialogMaxWidth,
    gap: design.dialogGap,
  },
  sample: {
    alignSelf: 'stretch',
    gap: design.captionGap,
  },
  caption: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  field: {
    maxWidth: design.dialogMaxWidth,
  },
})
