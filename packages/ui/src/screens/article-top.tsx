import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text/text'

export interface ArticleAuthor {
  name: string
  picture?: ReactNode
}

interface ArticleTopProps {
  title: string
  line?: string | undefined
  picture?: ReactNode
  author?: ArticleAuthor | undefined
  // Written the way people read a date, such as 3 December.
  publishedOn?: string | undefined
  style?: StyleProp<ViewStyle>
}

// The title, who wrote it and when, and the large picture.
export function ArticleTop({
  title,
  line,
  picture,
  author,
  publishedOn,
  style,
}: ArticleTopProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={style}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {line != null && <Text style={styles.line}>{line}</Text>}

      {(author != null || publishedOn != null) && (
        <View style={styles.author}>
          {author?.picture}
          <View>
            {author != null && (
              <Text style={styles.authorName}>{author.name}</Text>
            )}
            {publishedOn != null && (
              <Text style={styles.published}>{publishedOn}</Text>
            )}
          </View>
        </View>
      )}

      {picture != null && <View style={styles.picture}>{picture}</View>}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    title: {
      color: design.foreground,
      fontSize: 34,
      fontWeight: '700',
      letterSpacing: -1,
      lineHeight: 40,
    },
    line: {
      marginTop: 12,
      color: design.mutedForeground,
      fontSize: 18,
      lineHeight: 26,
    },
    author: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginTop: 20,
    },
    authorName: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 20,
    },
    published: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    picture: {
      overflow: 'hidden',
      marginTop: 24,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
  })

  return styles
}

prepareStyles(createStyles)
