import { Badge } from 'base-native/badge'
import { Button } from 'base-native/button'
import { CheckMark } from 'base-native/check-mark'
import { Checkbox } from 'base-native/checkbox'
import { Dialog } from 'base-native/dialog'
import { Slider } from 'base-native/slider'
import { Switch } from 'base-native/switch'
import { TextField } from 'base-native/text-field'
import type { Theme } from 'base-native/theme'
import { prepareLooks, useLooks, useTheme } from 'base-native/theme-provider'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/theme-board.json'

export function DeliveryForm() {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const [driver, setDriver] = useState('')
  const [crates, setCrates] = useState<readonly number[]>([12])
  const [isLeftAtDoor, setIsLeftAtDoor] = useState(true)
  const [isInvoiceSent, setIsInvoiceSent] = useState(true)
  const [isAskingToDelete, setIsAskingToDelete] = useState(false)

  function handleDeletePress() {
    setIsAskingToDelete(true)
  }

  function handleKeepPress() {
    setIsAskingToDelete(false)
  }

  return (
    <View style={looks.card}>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.formTitle}</Text>
        <Badge entrance="none">{copy.early}</Badge>
      </View>

      <Text style={looks.line}>{copy.formLine}</Text>

      <TextField
        entrance="none"
        label={copy.driverLabel}
        placeholder={copy.driverHint}
        value={driver}
        onChangeText={setDriver}
      />

      <View style={looks.choice}>
        <Text style={looks.words}>{copy.crates}</Text>
        <Text style={looks.words}>{crates[0]}</Text>
      </View>

      <Slider
        entrance="none"
        label={copy.crates}
        max={40}
        min={1}
        value={crates}
        onValueChange={setCrates}
      />

      <View style={looks.choice}>
        <Text style={looks.words}>{copy.doorLabel}</Text>
        <Switch
          entrance="none"
          label={copy.doorLabel}
          checked={isLeftAtDoor}
          onCheckedChange={setIsLeftAtDoor}
        />
      </View>

      <View style={looks.choice}>
        <Text style={looks.words}>{copy.invoiceLabel}</Text>
        <Checkbox
          checked={isInvoiceSent}
          entrance="none"
          label={copy.invoiceLabel}
          onCheckedChange={setIsInvoiceSent}
        >
          <CheckMark color={theme.primaryForeground} />
        </Checkbox>
      </View>

      <View style={looks.actions}>
        <Button
          entrance="none"
          label={copy.delete}
          variant="outline"
          onPress={handleDeletePress}
        />
        <Button entrance="none" label={copy.save} />
      </View>

      <Dialog
        closeLabel={copy.dialogClose}
        open={isAskingToDelete}
        description={copy.dialogMessage}
        title={copy.dialogTitle}
        onOpenChange={setIsAskingToDelete}
      >
        <Button
          entrance="none"
          label={copy.dialogKeep}
          onPress={handleKeepPress}
        />
      </Dialog>
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    card: {
      gap: theme.dialogGap,
      padding: theme.dialogPadding,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusExtraLarge,
      backgroundColor: theme.card,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    line: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    choice: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    words: {
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: theme.actionGap,
    },
  })

  return looks
}

prepareLooks(describeLooks)
