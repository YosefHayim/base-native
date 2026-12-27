import { Button } from 'base-native/button'
import { Slider } from 'base-native/slider'
import { Switch } from 'base-native/switch'
import { Text } from 'base-native/text'
import { TextField } from 'base-native/text-field'
import { useState } from 'react'
import { View } from 'react-native'

import copy from '@/copy/home.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

import { rowLooks } from './row-looks'

export function SettingsPiece() {
  const [workspace, setWorkspace] = useState(copy.workspaceName)
  const [hasReminders, setHasReminders] = useState(true)
  const [hasReport, setHasReport] = useState(false)

  return (
    <ShowcaseSheet id="front-settings">
      <TextField
        entrance="none"
        label={copy.workspace}
        placeholder={copy.workspacePlaceholder}
        value={workspace}
        onChangeText={setWorkspace}
      />

      <View style={rowLooks.row}>
        <Text style={rowLooks.name}>{copy.reminders}</Text>
        <Switch
          checked={hasReminders}
          entrance="none"
          label={copy.reminders}
          onCheckedChange={setHasReminders}
        />
      </View>

      <View style={rowLooks.row}>
        <Text style={rowLooks.name}>{copy.weeklyReport}</Text>
        <Switch
          checked={hasReport}
          entrance="none"
          label={copy.weeklyReport}
          onCheckedChange={setHasReport}
        />
      </View>

      <Slider defaultValue={[60]} entrance="none" label={copy.volume} />
      <Button entrance="none" label={copy.saveChanges} />
    </ShowcaseSheet>
  )
}
