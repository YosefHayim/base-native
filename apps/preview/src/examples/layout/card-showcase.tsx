import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { Badge } from 'touchmade/badge'
import { Button } from 'touchmade/button'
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

export function CardShowcase() {
  const [isPaid, setIsPaid] = useState(false)

  function togglePaid() {
    setIsPaid(isPaid == false)
  }

  return (
    <Card entrance="none" style={styles.card}>
      <CardHeader>
        <CardTitle>{copy.showcaseTitle}</CardTitle>
        <CardDescription>{copy.showcaseClient}</CardDescription>
        <CardAction>
          <PaidBadge isPaid={isPaid} />
        </CardAction>
      </CardHeader>

      <CardContent style={styles.lines}>
        <Text style={styles.total}>{copy.showcaseTotal}</Text>
        <Text style={styles.due}>{copy.showcaseDue}</Text>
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

const styles = StyleSheet.create({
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
