import { Badge } from 'base-native/badge'
import { Button } from 'base-native/button'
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
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/card.json'

export function CardShowcase() {
  const [isPaid, setIsPaid] = useState(false)

  function togglePaid() {
    setIsPaid(isPaid == false)
  }

  return (
    <Card entrance="none" style={looks.card}>
      <CardHeader>
        <CardTitle>{copy.showcaseTitle}</CardTitle>
        <CardDescription>{copy.showcaseClient}</CardDescription>
        <CardAction>
          <PaidBadge isPaid={isPaid} />
        </CardAction>
      </CardHeader>

      <CardContent style={looks.lines}>
        <Text style={looks.total}>{copy.showcaseTotal}</Text>
        <Text style={looks.due}>{copy.showcaseDue}</Text>
      </CardContent>

      <CardFooter>
        <PaidButton isPaid={isPaid} onPress={togglePaid} />
      </CardFooter>
    </Card>
  )
}

function PaidBadge({ isPaid }: { isPaid: boolean }) {
  if (isPaid) {
    return <Badge>{copy.showcasePaid}</Badge>
  }

  return <Badge variant="secondary">{copy.showcaseOpen}</Badge>
}

function PaidButton({
  isPaid,
  onPress,
}: {
  isPaid: boolean
  onPress: () => void
}) {
  if (isPaid) {
    return (
      <Button label={copy.showcaseUndo} onPress={onPress} variant="outline" />
    )
  }

  return <Button label={copy.showcasePay} onPress={onPress} />
}

const looks = StyleSheet.create({
  card: {
    alignSelf: 'center',
    maxWidth: 340,
  },
  lines: {
    gap: 4,
  },
  total: {
    color: design.foreground,
    fontSize: 34,
    fontWeight: '600',
    letterSpacing: -1,
  },
  due: {
    color: design.mutedForeground,
    fontSize: 14,
  },
})
