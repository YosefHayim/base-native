import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { Dot } from 'base-native/dot'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/dot.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface Message {
  sender: string
  preview: string
  time: string
}

export function DotShowcase() {
  const [readSenders, setReadSenders] = useState(['Priya Nair'])
  const unreadCount = copy.showcaseMessages.length - readSenders.length

  function toggleEverything() {
    if (unreadCount == 0) {
      setReadSenders([])
      return
    }

    const everySender = copy.showcaseMessages.map(function readSender(message) {
      return message.sender
    })

    setReadSenders(everySender)
  }

  function showMessage(message: Message) {
    const isUnread = readSenders.includes(message.sender) == false

    function markRead() {
      if (isUnread) {
        setReadSenders([...readSenders, message.sender])
      }
    }

    return (
      <Pressable
        key={message.sender}
        accessibilityRole="button"
        onPress={markRead}
        style={looks.message}
      >
        <View style={looks.dotSlot}>{isUnread && <Dot entrance="none" />}</View>

        <View style={looks.words}>
          <View style={looks.topLine}>
            <Text style={looks.sender}>{message.sender}</Text>
            <Text style={looks.preview}>{message.time}</Text>
          </View>
          <Text numberOfLines={1} style={looks.preview}>
            {message.preview}
          </Text>
        </View>
      </Pressable>
    )
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>
        {unreadCount} {copy.showcaseUnread}
      </Text>

      {copy.showcaseMessages.map(showMessage)}

      <Button
        entrance="none"
        label={pickToggleLabel(unreadCount)}
        onPress={toggleEverything}
        size="sm"
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

function pickToggleLabel(unreadCount: number) {
  if (unreadCount == 0) {
    return copy.showcaseMarkUnread
  }

  return copy.showcaseMarkRead
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  message: {
    flexDirection: 'row',
    gap: 10,
  },
  dotSlot: {
    width: 8,
    height: 20,
    justifyContent: 'center',
  },
  words: {
    flex: 1,
    gap: 2,
  },
  topLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  sender: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '500',
  },
  preview: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 20,
  },
})
