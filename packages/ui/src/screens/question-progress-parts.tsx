import { type StyleProp, View, type ViewStyle } from 'react-native'

interface QuestionProgressPiecesProps {
  questions: readonly { id: string }[]
  // The place of the question in sight, counted from 0.
  now: number
  label: string
  style: StyleProp<ViewStyle>
  pieceStyle: StyleProp<ViewStyle>
  reachedStyle: StyleProp<ViewStyle>
}

// One piece for every question, so a person sees one come or go.
export function QuestionProgressPieces({
  questions,
  now,
  label,
  style,
  pieceStyle,
  reachedStyle,
}: QuestionProgressPiecesProps) {
  const shownNumber = Math.min(now + 1, questions.length)
  const spokenLabel = label
    .split('{now}')
    .join(String(shownNumber))
    .split('{all}')
    .join(String(questions.length))

  return (
    <View
      accessibilityLabel={spokenLabel}
      accessibilityRole="progressbar"
      aria-valuemin={0}
      aria-valuemax={questions.length}
      aria-valuenow={shownNumber}
      accessible
      style={style}
    >
      {questions.map(function showPiece({ id }, place) {
        return (
          <View key={id} style={[pieceStyle, place <= now && reachedStyle]} />
        )
      })}
    </View>
  )
}
