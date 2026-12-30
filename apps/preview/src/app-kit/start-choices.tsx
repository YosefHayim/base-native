import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/app-kit.json'

import { KitSection } from './kit-section'
import { startingSets } from './starting-sets'

interface StartChoicesProps {
  canUndo: boolean
  canRemove: boolean
  onRandom: () => void
  onChooseSet: (picks: readonly string[]) => void
  onUndo: () => void
}

// Each of these changes many picks at once, so the way back stands beside them.
export function StartChoices({
  canUndo,
  canRemove,
  onRandom,
  onChooseSet,
  onUndo,
}: StartChoicesProps) {
  function handleRemoveAll() {
    onChooseSet([])
  }

  return (
    <KitSection line={copy.startLine} title={copy.startTitle}>
      <View style={styles.buttons}>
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
      <View style={styles.buttons}>
        <Button
          disabled={canUndo == false}
          entrance="none"
          icon={<Icon name="undo" width={14} />}
          label={copy.undo}
          size="sm"
          variant="outline"
          onPress={onUndo}
        />
        <Button
          disabled={canRemove == false}
          entrance="none"
          icon={<Icon name="delete" width={14} />}
          label={copy.removeAll}
          size="sm"
          variant="outline"
          onPress={handleRemoveAll}
        />
      </View>
    </KitSection>
  )
}

const styles = StyleSheet.create({
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
})
