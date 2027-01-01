import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { DoubleTapLike } from 'touchmade/double-tap-like'
import { MovingNumber } from 'touchmade/parts/moving-number'

import copy from '@/copy/double-tap-like.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { MadeiraPicture } from '@/examples/overlays/expanding-card-pictures'

interface LikesProps {
  isLiked: boolean
}

interface PostHeadingProps {
  isOpen: boolean
  onClose: () => void
}

export function DoubleTapLikeShowcase() {
  const [isLiked, setIsLiked] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  function togglePicture() {
    setIsOpen(isOpen == false)
  }

  function closePicture() {
    setIsOpen(false)
  }

  return (
    <ShowcaseSheet>
      <PostHeading isOpen={isOpen} onClose={closePicture} />

      <DoubleTapLike
        label={copy.sampleLabel}
        liked={isLiked}
        onLikedChange={setIsLiked}
        onPress={togglePicture}
      >
        <View style={styles.picture}>
          <MadeiraPicture place="peaks" />
        </View>
      </DoubleTapLike>

      <View style={styles.words}>
        {isOpen && <PictureFacts />}
        {isOpen == false && <Likes isLiked={isLiked} />}
      </View>
    </ShowcaseSheet>
  )
}

function PostHeading({ isOpen, onClose }: PostHeadingProps) {
  return (
    <View style={styles.heading}>
      <Avatar entrance="none" name={copy.showcase.author} size="md" />

      <View style={styles.headingWords}>
        <Text style={styles.name}>{copy.showcase.author}</Text>
        <Text style={styles.line}>{copy.showcase.when}</Text>
      </View>

      {isOpen && (
        <Button
          entrance="none"
          label={copy.showcase.back}
          onPress={onClose}
          size="sm"
          variant="outline"
        />
      )}
    </View>
  )
}

function Likes({ isLiked }: LikesProps) {
  const likeCount = copy.likesBefore + Number(isLiked)
  const likeWords = `${likeCount} ${copy.showcase.likesWord}`

  return (
    <>
      <MovingNumber effect="roll" style={styles.name}>
        {likeWords}
      </MovingNumber>
      <Text style={styles.line}>{copy.showcase.hint}</Text>
    </>
  )
}

function PictureFacts() {
  return (
    <>
      {copy.showcase.facts.map(function showFact(fact) {
        return (
          <View key={fact.name} style={styles.fact}>
            <Text style={styles.line}>{fact.name}</Text>
            <Text style={styles.factWords}>{fact.words}</Text>
          </View>
        )
      })}
    </>
  )
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headingWords: {
    flex: 1,
    gap: 1,
  },
  name: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  picture: {
    aspectRatio: 1,
  },
  words: {
    minHeight: 66,
    gap: 4,
  },
  fact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  factWords: {
    color: design.foreground,
    fontSize: 13,
    lineHeight: 18,
  },
})
