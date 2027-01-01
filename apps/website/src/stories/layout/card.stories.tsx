import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, Text } from 'react-native'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from 'touchmade/card'
import { design } from 'touchmade/design'

import copy from '@/copy/card.json'

function CardStory() {
  return (
    <Card style={styles.card}>
      <CardHeader>
        <CardTitle>{copy.cardTitle}</CardTitle>
        <CardDescription>{copy.cardDescription}</CardDescription>
        <CardAction>
          <Text style={styles.action}>{copy.cardAction}</Text>
        </CardAction>
      </CardHeader>

      <CardContent>
        <Text style={styles.message}>{copy.cardMessage}</Text>
      </CardContent>

      <CardFooter>
        <Text style={styles.footer}>{copy.cardFooter}</Text>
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

const styles = StyleSheet.create({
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
