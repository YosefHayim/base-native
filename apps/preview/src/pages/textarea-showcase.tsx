import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { Textarea } from 'base-native/textarea'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/textarea.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const REPLY_LIMIT = 200

export function TextareaShowcase() {
  const [reply, setReply] = useState(copy.showcaseReply)
  const [isPosted, setIsPosted] = useState(false)
  const isTooLong = reply.length > REPLY_LIMIT

  function handlePost() {
    setIsPosted(true)
  }

  function handleEdit() {
    setIsPosted(false)
  }

  if (isPosted) {
    return (
      <ShowcaseSheet view="posted">
        <Text style={looks.title}>{copy.showcasePosted}</Text>
        <Text style={looks.words}>{reply}</Text>
        <Button
          entrance="none"
          label={copy.showcaseEdit}
          variant="outline"
          onPress={handleEdit}
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet view="form">
      <Text style={looks.title}>{copy.showcaseTitle}</Text>
      <Text style={looks.review}>{copy.showcaseReview}</Text>

      <Textarea
        entrance="none"
        invalid={isTooLong}
        label={copy.showcaseTitle}
        placeholder={copy.showcasePlaceholder}
        style={looks.reply}
        value={reply}
        onChangeText={setReply}
      />

      <Text style={[looks.count, isTooLong && looks.countOver]}>
        {reply.length} {copy.showcaseLimit}
      </Text>

      <Button
        entrance="none"
        disabled={isTooLong || reply == ''}
        label={copy.showcasePost}
        onPress={handlePost}
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  review: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
    lineHeight: 21,
  },
  words: {
    color: design.foreground,
    fontSize: design.labelSize,
    lineHeight: 21,
  },
  reply: {
    minHeight: 104,
  },
  count: {
    marginTop: -16,
    alignSelf: 'flex-end',
    color: design.mutedForeground,
    fontSize: 12,
  },
  countOver: {
    color: design.destructive,
  },
})
