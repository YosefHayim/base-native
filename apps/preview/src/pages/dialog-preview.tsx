import { Button } from 'base-native/button'
import { Dialog } from 'base-native/dialog'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import en from '../en.json'

export function DialogPreview() {
  const [isOpen, setIsOpen] = useState(false)

  function handleOpenPress() {
    setIsOpen(true)
  }

  function handleClose() {
    setIsOpen(false)
  }

  return (
    <View>
      <Button
        isDisabled={false}
        label={en.dialogOpen}
        variant="primary"
        onPress={handleOpenPress}
      />
      <Dialog
        isOpen={isOpen}
        message={en.dialogMessage}
        title={en.dialogCardTitle}
        onClose={handleClose}
      >
        <View style={looks.actions}>
          <Button
            isDisabled={false}
            label={en.dialogCancel}
            variant="outline"
            onPress={handleClose}
          />
          <Button
            isDisabled={false}
            label={en.dialogSave}
            variant="primary"
            onPress={handleClose}
          />
        </View>
      </Dialog>
    </View>
  )
}

const looks = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    gap: theme.actionGap,
  },
})
