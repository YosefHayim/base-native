import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Badge } from 'touchmade/badge'
import { Button } from 'touchmade/button'
import { CheckMark } from 'touchmade/check-mark'
import { Checkbox } from 'touchmade/checkbox'
import type { Design } from 'touchmade/design'
import { prepareStyles, useDesign, useStyles } from 'touchmade/design-provider'
import { Dialog } from 'touchmade/dialog'
import { Slider } from 'touchmade/slider'
import { Switch } from 'touchmade/switch'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/design-board.json'

export function DeliveryForm() {
  const styles = useStyles(createStyles)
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
    <View style={styles.card}>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.formTitle}</Text>
        <Badge entrance="none">{copy.early}</Badge>
      </View>

      <Text style={styles.line}>{copy.formLine}</Text>

      <TextField
        entrance="none"
        label={copy.driverLabel}
        placeholder={copy.driverHint}
        value={driver}
        onChangeText={setDriver}
      />

      <View style={styles.choice}>
        <Text style={styles.words}>{copy.crates}</Text>
        <Text style={styles.words}>{crates[0]}</Text>
      </View>

      <Slider
        entrance="none"
        label={copy.crates}
        max={40}
        min={1}
        value={crates}
        onValueChange={setCrates}
      />

      <View style={styles.choice}>
        <Text style={styles.words}>{copy.doorLabel}</Text>
        <Switch
          entrance="none"
          label={copy.doorLabel}
          checked={isLeftAtDoor}
          onCheckedChange={setIsLeftAtDoor}
        />
      </View>

      <View style={styles.choice}>
        <Text style={styles.words}>{copy.invoiceLabel}</Text>
        <Checkbox
          checked={isInvoiceSent}
          entrance="none"
          label={copy.invoiceLabel}
          onCheckedChange={setIsInvoiceSent}
        >
          <CheckMark color={design.primaryForeground} />
        </Checkbox>
      </View>

      <View style={styles.actions}>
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
