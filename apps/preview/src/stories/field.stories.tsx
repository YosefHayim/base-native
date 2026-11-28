import type { Meta, StoryObj } from '@storybook/react-native'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from 'base-native/field'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'
import { expect } from 'storybook/test'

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

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheErrors({ canvas }: PlayStep) {
  const errors = canvas.getAllByText(copy.fieldError)

  await expect(errors).toHaveLength(FIELD_SAMPLES.length)

  for (const error of errors) {
    await expect(error).toBeVisible()
  }
}

export const Orientations: Story = {
  play: showTheErrors,
}

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    maxWidth: theme.dialogMaxWidth,
    gap: theme.dialogGap,
  },
  sample: {
    alignSelf: 'stretch',
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  field: {
    maxWidth: theme.dialogMaxWidth,
  },
})
