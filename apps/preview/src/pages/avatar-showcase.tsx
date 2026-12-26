import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from 'base-native/avatar'
import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/avatar.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface Person {
  name: string
  initials: string
  role: string
}

export function AvatarShowcase() {
  const [reviewerNames, setReviewerNames] = useState([
    'Maya Levin',
    'Omar Haddad',
  ])

  const reviewers = copy.showcasePeople.filter(function isReviewer(person) {
    return reviewerNames.includes(person.name)
  })

  function toggleReviewer(name: string) {
    if (reviewerNames.includes(name)) {
      const otherNames = reviewerNames.filter(function isOther(reviewerName) {
        return reviewerName != name
      })

      setReviewerNames(otherNames)
      return
    }

    setReviewerNames([...reviewerNames, name])
  }

  function showReviewer(person: Person) {
    return (
      <Avatar key={person.name} entrance="none">
        <AvatarFallback>{person.initials}</AvatarFallback>
      </Avatar>
    )
  }

  function showPerson(person: Person) {
    const isReviewer = reviewerNames.includes(person.name)

    return (
      <View key={person.name} style={looks.person}>
        <Avatar entrance="none" size="lg">
          <AvatarFallback>{person.initials}</AvatarFallback>
        </Avatar>

        <View style={looks.words}>
          <Text style={looks.name}>{person.name}</Text>
          <Text style={looks.line}>{person.role}</Text>
        </View>

        <Button
          entrance="none"
          label={pickActionLabel(isReviewer)}
          onPress={function pressPerson() {
            toggleReviewer(person.name)
          }}
          size="small"
          variant="outline"
        />
      </View>
    )
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Avatar entrance="none" size="lg">
          <AvatarFallback>{copy.showcasePictureLetters}</AvatarFallback>
          <AvatarImage
            alt={copy.showcasePictureLabel}
            src={copy.showcasePictureAddress}
          />
        </Avatar>

        <View style={looks.words}>
          <Text style={looks.title}>{copy.showcaseTitle}</Text>
          <Text style={looks.line}>
            {reviewers.length} {copy.showcaseCountLine}
          </Text>
        </View>

        <AvatarGroup>{reviewers.map(showReviewer)}</AvatarGroup>
      </View>

      {copy.showcasePeople.map(showPerson)}
    </ShowcaseSheet>
  )
}

function pickActionLabel(isReviewer: boolean) {
  if (isReviewer) {
    return copy.showcaseRemove
  }

  return copy.showcaseAdd
}

const looks = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  name: {
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
})
