import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { ScrollSection } from 'touchmade/scroll-progress'
import { Text } from 'touchmade/text'

import copy from '@/copy/scroll-progress.json'

// The text of the examples. The comments after it don't count as read.
export function Recipe() {
  return (
    <>
      <Text style={looks.intro}>{copy.showcaseIntro}</Text>

      {copy.sections.map(function showSection({ title, paragraphs }) {
        return (
          <ScrollSection key={title} style={looks.section} title={title}>
            <Text accessibilityRole="header" style={looks.heading}>
              {title}
            </Text>
            {paragraphs.map(function showParagraph(paragraph) {
              return (
                <Text key={paragraph} style={looks.paragraph}>
                  {paragraph}
                </Text>
              )
            })}
          </ScrollSection>
        )
      })}

      <View style={looks.comments}>
        <Text style={looks.commentsTitle}>{copy.afterTitle}</Text>
        {copy.comments.map(function showComment({ name, words }) {
          return (
            <Text key={name} style={looks.comment}>
              <Text style={looks.commentName}>{name}</Text>
              {`  ${words}`}
            </Text>
          )
        })}
      </View>
    </>
  )
}

const looks = StyleSheet.create({
  intro: {
    color: design.mutedForeground,
    fontSize: 16,
    lineHeight: 24,
  },
  section: {
    gap: 10,
    paddingTop: 28,
  },
  heading: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 24,
  },
  paragraph: {
    color: design.foreground,
    fontSize: 16,
    lineHeight: 25,
  },
  comments: {
    gap: 10,
    marginTop: 32,
    paddingTop: 20,
    borderTopWidth: 1,
    borderColor: design.border,
  },
  commentsTitle: {
    color: design.mutedForeground,
    fontSize: 14,
    fontWeight: '500',
  },
  comment: {
    color: design.foreground,
    fontSize: 14,
    lineHeight: 20,
  },
  commentName: {
    fontWeight: '600',
  },
})
