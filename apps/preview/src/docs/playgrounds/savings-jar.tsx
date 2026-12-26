import { Button } from 'base-native/button'
import { SavingsJar } from 'base-native/savings-jar'
import { View } from 'react-native'

import copy from '@/copy/savings-jar.json'

import {
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const pourTheRest = changesSettingTo('value', 2000, 'handlePourPress')

const jarAndButton = { gap: 20 }

export const savingsJarPlayground = createPlayground({
  control: SavingsJar,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/savings-jar': { SavingsJar },
    'react-native': { View },
  },
  start: (
    <View style={jarAndButton}>
      <SavingsJar
        label={copy.showcaseLabel}
        markEvery={500}
        max={2000}
        value={1240}
      />
      <Button
        label={copy.playgroundAdd}
        variant="outline"
        onPress={pourTheRest}
      />
    </View>
  ),
  kinds: {
    value: { type: 'number', least: 0, most: 2000, step: 20 },
    max: { type: 'number', least: 500, most: 5000, step: 250 },
    markEvery: { type: 'number', least: 0, most: 1000, step: 100 },
  },
})
