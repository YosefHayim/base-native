import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Textarea } from 'touchmade/textarea'

import copy from '@/copy/textarea.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
        <ShowcaseTitle>{copy.showcasePosted}</ShowcaseTitle>
        <Text style={styles.words}>{reply}</Text>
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
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
      <Text style={styles.review}>{copy.showcaseReview}</Text>

      <Textarea
        entrance="none"
        invalid={isTooLong}
        label={copy.showcaseTitle}
        placeholder={copy.showcasePlaceholder}
        style={styles.reply}
        value={reply}
        onChangeText={setReply}
      />

      <Text style={[styles.count, isTooLong && styles.countOver]}>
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

const styles = StyleSheet.create({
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
