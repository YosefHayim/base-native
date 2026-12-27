import { Badge } from 'base-native/badge'
import { Button } from 'base-native/button'
import { CheckMark } from 'base-native/check-mark'
import { Checkbox } from 'base-native/checkbox'
import type { Design } from 'base-native/design'
import { prepareLooks, useDesign, useLooks } from 'base-native/design-provider'
import { Dialog } from 'base-native/dialog'
import { Slider } from 'base-native/slider'
import { Switch } from 'base-native/switch'
import { TextField } from 'base-native/text-field'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/design-board.json'

export function DeliveryForm() {
  const looks = useLooks(describeLooks)
  const design = useDesign()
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
          <CheckMark color={design.primaryForeground} />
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    card: {
      gap: design.dialogGap,
      padding: design.dialogPadding,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      backgroundColor: design.card,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
    },
    line: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    choice: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    words: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: design.actionGap,
    },
  })

  return looks
}

prepareLooks(describeLooks)
