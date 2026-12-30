import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { EmojiPicker } from 'touchmade/emoji-picker'

import copy from '@/copy/emoji-picker.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function EmojiPickerShowcase() {
  const [reactions, setReactions] = useState(['❤️'])
  const [recent, setRecent] = useState(['❤️', '😂', '👍🏽', '🙏🏽', '🥹'])
  const [isOpen, setIsOpen] = useState(true)

  let buttonLabel = copy.reactLabel

  if (isOpen) {
    buttonLabel = copy.closeLabel
  }

  function addReaction(emoji: string) {
    const othersUsed = recent.filter(function isOther(earlier) {
      return earlier != emoji
    })

    setRecent([emoji, ...othersUsed])
    setIsOpen(false)

    if (reactions.includes(emoji) == false) {
      setReactions([...reactions, emoji])
    }
  }

  function removeReaction(emoji: string) {
    const others = reactions.filter(function isOther(reaction) {
      return reaction != emoji
    })

    setReactions(others)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.name}>{copy.chatName}</Text>
        <Text style={styles.when}>{copy.chatWhen}</Text>
      </View>

      <View style={[styles.bubble, styles.theirs]}>
        <Text style={styles.message}>{copy.chatMessage}</Text>
      </View>

      <View style={styles.reactions}>
        {reactions.map(function renderReaction(emoji) {
          return (
            <Pressable
              accessibilityLabel={`${copy.removeLabel} ${emoji}`}
              accessibilityRole="button"
              key={emoji}
              onPress={function removeThis() {
                removeReaction(emoji)
              }}
              style={styles.reaction}
            >
              <Text style={styles.message}>{emoji}</Text>
            </Pressable>
          )
        })}

        <Button
          entrance="none"
          label={buttonLabel}
          onPress={function togglePicker() {
            setIsOpen(!isOpen)
          }}
          size="sm"
          variant="outline"
        />
      </View>

      {isOpen && <EmojiPicker onValueChange={addReaction} recent={recent} />}

      {!isOpen && (
        <View style={[styles.bubble, styles.mine]}>
          <Text style={styles.myMessage}>{copy.chatReply}</Text>
        </View>
      )}
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: { gap: 2 },
  name: { color: design.foreground, fontSize: 17, fontWeight: '600' },
  when: { color: design.mutedForeground, fontSize: 13 },
  bubble: {
    maxWidth: '88%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  theirs: { alignSelf: 'flex-start', backgroundColor: design.secondary },
  mine: { alignSelf: 'flex-end', backgroundColor: design.primary },
  message: { color: design.foreground, fontSize: 15, lineHeight: 21 },
  myMessage: { color: design.primaryForeground, fontSize: 15, lineHeight: 21 },
  reactions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  reaction: {
    height: 32,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: design.secondary,
  },
})
