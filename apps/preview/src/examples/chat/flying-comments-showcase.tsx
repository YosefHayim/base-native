import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { type FlyingComment, FlyingComments } from 'touchmade/flying-comments'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/flying-comments.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import { Sunset } from './flying-comments-sunset'

export function FlyingCommentsShowcase() {
  const [comments, setComments] = useState<FlyingComment[]>(copy.comments)
  const [draft, setDraft] = useState('')

  function handleSend() {
    const ownComment = {
      id: `own-${comments.length}`,
      name: copy.ownName,
      text: draft.trim(),
      own: true,
    }

    setComments([...comments, ownComment])
    setDraft('')
  }

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <FlyingComments comments={comments} entrance="none">
        <Sunset height={220} />
      </FlyingComments>

      <View style={styles.form}>
        <TextField
          entrance="none"
          label={copy.fieldLabel}
          placeholder={copy.fieldPlaceholder}
          value={draft}
          onChangeText={setDraft}
        />
        <Button
          disabled={draft.trim() == ''}
          entrance="none"
          label={copy.send}
          onPress={handleSend}
        />
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  words: {
    gap: 4,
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
  form: {
    gap: 12,
  },
})
