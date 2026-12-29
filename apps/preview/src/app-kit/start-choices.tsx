import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/app-kit.json'

import { KitSection } from './kit-section'
import { startingSets } from './starting-sets'

interface StartChoicesProps {
  onRandom: () => void
  onChooseSet: (picks: readonly string[]) => void
}

export function StartChoices({ onRandom, onChooseSet }: StartChoicesProps) {
  return (
    <KitSection line={copy.startLine} title={copy.startTitle}>
      <View style={looks.buttons}>
        <Button
          entrance="none"
          icon={<Icon color="primaryForeground" name="refresh" width={14} />}
          label={copy.random}
          size="sm"
          onPress={onRandom}
        />
        {startingSets.map(function showSet({ title, picks }) {
          function handlePress() {
            onChooseSet(picks)
          }

          return (
            <Button
              entrance="none"
              icon={<Icon name="grid" width={14} />}
              key={title}
              label={title}
              size="sm"
              variant="outline"
              onPress={handlePress}
            />
          )
        })}
      </View>
    </KitSection>
  )
}

const looks = StyleSheet.create({
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
})
