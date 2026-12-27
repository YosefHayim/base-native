import { design } from 'base-native/design'
import { Switch } from 'base-native/switch'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/showcases.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface SettingProps {
  label: string
  line: string
  startsOn: boolean
  isLocked?: boolean
}

export function SwitchShowcase() {
  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.notificationsTitle}</Text>

      <Setting label={copy.messages} line={copy.messagesLine} startsOn={true} />
      <Setting
        label={copy.reminders}
        line={copy.remindersLine}
        startsOn={false}
      />
      <Setting
        isLocked
        label={copy.offers}
        line={copy.offersLine}
        startsOn={false}
      />
    </ShowcaseSheet>
  )
}

function Setting({ label, line, startsOn, isLocked = false }: SettingProps) {
  const [isOn, setIsOn] = useState(startsOn)

  return (
    <View style={looks.setting}>
      <View style={looks.words}>
        <Text style={looks.label}>{label}</Text>
        <Text style={looks.line}>{line}</Text>
      </View>

      <Switch
        entrance="none"
        label={label}
        disabled={isLocked}
        checked={isOn}
        onCheckedChange={setIsOn}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  setting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  label: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
