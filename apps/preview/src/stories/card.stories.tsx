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
import { design } from 'base-native/design'
import { StyleSheet, Text } from 'react-native'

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

export const Composed: Story = {}

const looks = StyleSheet.create({
  card: {
    maxWidth: design.dialogMaxWidth,
  },
  action: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
  message: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
  footer: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
