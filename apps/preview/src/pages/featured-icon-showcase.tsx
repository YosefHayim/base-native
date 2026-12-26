import { Button } from 'base-native/button'
import { FeaturedIcon } from 'base-native/featured-icon'
import { Icon } from 'base-native/icon'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/featured-icon.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function FeaturedIconShowcase() {
  const [isPaid, setIsPaid] = useState(false)

  function handleToggle() {
    const willBePaid = isPaid == false

    setIsPaid(willBePaid)
  }

  return (
    <ShowcaseSheet view={String(isPaid)}>
      <Invoice isPaid={isPaid} onPress={handleToggle} />
    </ShowcaseSheet>
  )
}

interface InvoiceProps {
  isPaid: boolean
  onPress: () => void
}

function Invoice({ isPaid, onPress }: InvoiceProps) {
  if (isPaid) {
    return (
      <View style={looks.invoice}>
        <FeaturedIcon entrance="fade" size="xl" variant="dark">
          <Icon color="background" name="check" width={24} />
        </FeaturedIcon>
        <Text style={looks.title}>{copy.showcasePaidTitle}</Text>
        <Text style={looks.line}>{copy.showcasePaidLine}</Text>
        <Button label={copy.showcaseUndo} variant="outline" onPress={onPress} />
      </View>
    )
  }

  return (
    <View style={looks.invoice}>
      <FeaturedIcon entrance="none" size="xl" variant="outline">
        <Icon name="warning" width={24} />
      </FeaturedIcon>
      <Text style={looks.title}>{copy.showcaseDueTitle}</Text>
      <Text style={looks.line}>{copy.showcaseDueLine}</Text>
      <Button label={copy.showcasePay} onPress={onPress} />
    </View>
  )
}

const looks = StyleSheet.create({
  invoice: {
    alignItems: 'center',
    gap: 12,
  },
  title: {
    color: theme.foreground,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 14,
    textAlign: 'center',
  },
})
