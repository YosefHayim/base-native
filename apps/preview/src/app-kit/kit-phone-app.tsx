import { StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { KitApp } from 'touchmade/kit/kit-app'
import { Text } from 'touchmade/text'

import copy from '@/copy/app-kit.json'
import { FULL_PHONE_INSETS } from '@/docs/stages/phone-stage'

import { pieces, screens } from './every-kit-part'

interface KitPhoneAppProps {
  picks: readonly string[]
  firstScreen: string | null
}

// The same files that the command puts into an app, on the phone of the page.
export function KitPhoneApp({ picks, firstScreen }: KitPhoneAppProps) {
  function isPicked({ name }: { name: string }) {
    return picks.includes(name)
  }

  if (picks.length == 0) {
    return <EmptyPhone />
  }

  return (
    <KitApp
      firstScreen={firstScreen ?? undefined}
      insets={FULL_PHONE_INSETS}
      pieces={pieces.filter(isPicked)}
      screens={screens.filter(isPicked)}
    />
  )
}

function EmptyPhone() {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.glass}>
      <Text style={styles.title}>{copy.emptyPhoneTitle}</Text>
      <Text style={styles.line}>{copy.emptyPhoneLine}</Text>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    glass: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 40,
      backgroundColor: design.background,
    },
    title: {
      color: design.foreground,
      fontSize: 18,
      fontWeight: '600',
      textAlign: 'center',
    },
    line: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
