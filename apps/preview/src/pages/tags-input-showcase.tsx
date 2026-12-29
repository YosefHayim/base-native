import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Tag } from 'touchmade/tag'
import { TagsInput } from 'touchmade/tags-input'

import copy from '@/copy/tags-input.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const MOST_WORDS = 6

const startWords: readonly string[] = copy.showcaseTags

export function TagsInputShowcase() {
  const [searchWords, setSearchWords] = useState(startWords)
  const [isPublished, setIsPublished] = useState(false)

  function handlePublish() {
    setIsPublished(true)
  }

  function handleEdit() {
    setIsPublished(false)
  }

  if (isPublished) {
    return (
      <ShowcaseSheet>
        <View style={looks.words}>
          <Text style={looks.title}>{copy.showcaseTitle}</Text>
          <Text style={looks.line}>{copy.showcaseDone}</Text>
        </View>

        <View style={looks.tags}>{searchWords.map(showTag)}</View>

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
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <View style={looks.field}>
        <TagsInput
          entrance="none"
          label={copy.showcaseLabel}
          words={{ listIsFull: copy.showcaseLimit }}
          maxTags={MOST_WORDS}
          placeholder={copy.showcasePlaceholder}
          value={searchWords}
          onValueChange={setSearchWords}
        />
        <Text style={looks.line}>
          {`${searchWords.length} ${copy.showcaseCountEnd}`}
        </Text>
      </View>

      <Button
        entrance="none"
        disabled={searchWords.length == 0}
        label={copy.showcasePublish}
        onPress={handlePublish}
      />
    </ShowcaseSheet>
  )
}

function showTag(searchWord: string) {
  return <Tag entrance="none" key={searchWord} label={searchWord} />
}

const looks = StyleSheet.create({
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  field: {
    gap: 8,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
})
