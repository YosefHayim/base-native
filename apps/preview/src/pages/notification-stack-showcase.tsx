import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import {
  NotificationStack,
  type StackedNotification,
} from 'touchmade/notification-stack'

import copy from '@/copy/notification-stack.json'
import { facesByName } from '@/docs/example-people'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const firstMessages = copy.messages.map(showSender)
const firstDeliveries = copy.deliveries.map(showParcel)

export function NotificationStackShowcase() {
  const [messages, setMessages] = useState(firstMessages)
  const [deliveries, setDeliveries] = useState(firstDeliveries)
  const [sentCount, setSentCount] = useState(0)
  const isEmpty = messages.length + deliveries.length == 0

  function removeMessages(names: readonly string[]) {
    setMessages(dropNotifications(messages, names))
  }

  function removeDeliveries(names: readonly string[]) {
    setDeliveries(dropNotifications(deliveries, names))
  }

  function sendMessage() {
    const message = showSender({
      ...copy.laterMessage,
      name: `later-${sentCount}`,
    })

    setSentCount(sentCount + 1)
    setMessages([message, ...messages])
  }

  function bringBack() {
    setMessages(firstMessages)
    setDeliveries(firstDeliveries)
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <View style={looks.stacks}>
        <NotificationStack
          entrance="none"
          label={copy.messagesLabel}
          notifications={messages}
          onRemove={removeMessages}
        />

        <NotificationStack
          entrance="none"
          label={copy.deliveriesLabel}
          notifications={deliveries}
          onRemove={removeDeliveries}
        />

        {isEmpty && <Text style={looks.empty}>{copy.showcaseEmpty}</Text>}
      </View>

      <View style={looks.answers}>
        <Button
          disabled={messages == firstMessages && deliveries == firstDeliveries}
          entrance="none"
          label={copy.showcaseUndo}
          onPress={bringBack}
          style={looks.answer}
          variant="outline"
        />
        <Button
          entrance="none"
          label={copy.showcaseNew}
          onPress={sendMessage}
          style={looks.answer}
        />
      </View>
    </ShowcaseSheet>
  )
}

function showSender(message: StackedNotification): StackedNotification {
  return {
    ...message,
    media: (
      <Avatar
        blinks={false}
        entrance="none"
        name={message.title}
        person={facesByName[message.title]}
      />
    ),
  }
}

function showParcel(delivery: StackedNotification): StackedNotification {
  return { ...delivery, media: <ParcelMark /> }
}

function ParcelMark() {
  return (
    <View style={looks.parcel}>
      <Icon height={18} name="bag" width={18} />
    </View>
  )
}

export function dropNotifications(
  notifications: readonly StackedNotification[],
  removedNames: readonly string[],
): StackedNotification[] {
  return notifications.filter(function isKept(notification) {
    return removedNames.includes(notification.name) == false
  })
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  stacks: {
    minHeight: 230,
    gap: 20,
  },
  empty: {
    marginTop: 60,
    color: design.mutedForeground,
    fontSize: 14,
    textAlign: 'center',
  },
  parcel: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: design.secondary,
  },
  answers: {
    flexDirection: 'row',
    gap: 8,
  },
  answer: {
    flex: 1,
  },
})
