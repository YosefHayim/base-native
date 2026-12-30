import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Switch } from 'touchmade/switch'

import copy from '@/copy/showcases.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

interface SettingProps {
  label: string
  line: string
  startsOn: boolean
  isLocked?: boolean
}

export function SwitchShowcase() {
  return (
    <ShowcaseSheet>
      <ShowcaseTitle>{copy.notificationsTitle}</ShowcaseTitle>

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
    <View style={styles.setting}>
      <View style={styles.words}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.line}>{line}</Text>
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

const styles = StyleSheet.create({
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
