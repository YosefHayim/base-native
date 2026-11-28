import type { Meta, StoryObj } from '@storybook/react-native'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from 'base-native/card'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/card.json'

function CardStory() {
  return (
    <Card style={looks.card}>
      <CardHeader>
        <CardTitle>{copy.cardTitle}</CardTitle>
        <CardDescription>{copy.cardDescription}</CardDescription>
        <CardAction>
          <Text style={looks.action}>{copy.cardAction}</Text>
        </CardAction>
      </CardHeader>

      <CardContent>
        <Text style={looks.message}>{copy.cardMessage}</Text>
      </CardContent>

      <CardFooter>
        <Text style={looks.footer}>{copy.cardFooter}</Text>
      </CardFooter>
    </Card>
  )
}

const meta = {
  title: 'Card',
  component: CardStory,
} satisfies Meta<typeof CardStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheCard({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.cardTitle)).toBeVisible()
  await expect(canvas.getByText(copy.cardMessage)).toBeVisible()
  await expect(canvas.getByText(copy.cardFooter)).toBeVisible()
}

export const Composed: Story = {
  play: showTheCard,
}

const looks = StyleSheet.create({
  card: {
    maxWidth: theme.dialogMaxWidth,
  },
  action: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  message: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
  footer: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
