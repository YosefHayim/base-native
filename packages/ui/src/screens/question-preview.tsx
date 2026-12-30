import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native'

import { prepareStyles, useStyles } from '../design/touchmade'
import { PreviewRoom } from './question-preview-parts'

interface QuestionPreviewProps {
  // Your small picture of the app. Without it, nothing is shown.
  children?: ReactNode
  height?: number
  style?: StyleProp<ViewStyle>
}

const USUAL_HEIGHT = 208

// The room for the live picture above a question. A change of height moves.
export function QuestionPreview({
  children,
  height = USUAL_HEIGHT,
  style,
}: QuestionPreviewProps) {
  const styles = useStyles(createStyles)

  // Only undefined counts: a preview that draws null keeps its room.
  if (children === undefined) {
    return null
  }

  return (
    <PreviewRoom fullHeight={height} style={[styles.preview, style]}>
      {children}
    </PreviewRoom>
  )
}

function createStyles() {
  const styles = StyleSheet.create({
    preview: {
      overflow: 'hidden',
    },
  })

  return styles
}

prepareStyles(createStyles)
