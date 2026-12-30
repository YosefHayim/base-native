import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import {
  ProfileHeader,
  type ProfileHeaderAction,
} from 'touchmade/profile-header'
import { Text } from 'touchmade/text'

import copy from '@/copy/profile-header.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function ProfileHeaderShowcase() {
  const [orderState, setOrderState] = useState('new')
  const [note, setNote] = useState(copy.quietNote)

  function changeOrderState(stateId: string) {
    setOrderState(stateId)
    setNote(copy.quietNote)
  }

  function openMessage() {
    setNote(copy.messageNote)
  }

  function printSlip() {
    setNote(copy.printNote)
  }

  function warnBeforeCancelling() {
    setNote(copy.cancelNote)
  }

  const actions: ProfileHeaderAction[] = [
    {
      id: 'message',
      label: copy.message,
      icon: 'chat',
      onPress: openMessage,
    },
    { id: 'print', label: copy.print, icon: 'print', onPress: printSlip },
    {
      id: 'cancel',
      label: copy.cancel,
      icon: 'close-circle',
      variant: 'destructive',
      onPress: warnBeforeCancelling,
    },
  ]

  return (
    <ShowcaseSheet>
      <ProfileHeader
        actions={actions}
        description={copy.orderNote}
        detail={copy.orderPickup}
        entrance="none"
        onValueChange={changeOrderState}
        states={copy.orderStates}
        title={copy.orderTitle}
        value={orderState}
      />

      <View style={styles.lines}>
        {copy.orderLines.map(function toLine(line) {
          return (
            <View key={line.name} style={styles.line}>
              <Text style={styles.name}>{line.name}</Text>
              <Text style={styles.price}>{line.price}</Text>
            </View>
          )
        })}
      </View>

      <View accessibilityLiveRegion="polite">
        <CrossFade name={note}>
          <Text style={styles.note}>{note}</Text>
        </CrossFade>
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  lines: {
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  line: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  name: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 15,
  },
  price: {
    color: design.foreground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  note: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
