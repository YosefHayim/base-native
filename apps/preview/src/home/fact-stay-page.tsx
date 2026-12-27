import { Button } from 'base-native/button'
import { Slider } from 'base-native/slider'
import { Switch } from 'base-native/switch'
import type { Theme } from 'base-native/theme'
import { prepareLooks, useLooks } from 'base-native/theme-provider'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/home.json'

const HIGHEST_PRICE = [64]

// The page that is seen in light and in dark mode at once.
export function FactStayPage() {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.page}>
      <View style={looks.column}>
        <View style={looks.top}>
          <View>
            <Text style={looks.title}>{copy.stayName}</Text>
            <Text style={looks.line}>{copy.stayPlace}</Text>
          </View>
          <Switch checked entrance="none" onCheckedChange={ignore} />
        </View>

        <Slider entrance="none" value={HIGHEST_PRICE} />
        <Button entrance="none" label={copy.book} />
      </View>
    </View>
  )
}

function ignore() {}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    page: {
      flex: 1,
      alignItems: 'center',
      backgroundColor: theme.background,
    },
    column: {
      width: 248,
      gap: 18,
      paddingTop: 24,
    },
    top: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      color: theme.foreground,
      fontSize: 17,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    line: {
      color: theme.mutedForeground,
      fontSize: 13,
      lineHeight: 19,
    },
  })

  return looks
}

prepareLooks(describeLooks)
