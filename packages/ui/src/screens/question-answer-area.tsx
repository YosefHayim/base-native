import type { Ref } from 'react'
import {
  type StyleProp,
  type TextInputInstance,
  View,
  type ViewStyle,
} from 'react-native'

import { ManyChoices, OneChoice, ScaleChoice } from './questions-screen/choices'
import {
  type Question,
  type QuestionAnswer,
  toggleChoice,
} from './questions-screen/rules'
import { NumberAnswer, TextAnswer } from './questions-screen/typed'
import {
  type QuestionsWords,
  useQuestionsWords,
} from './questions-screen/words'

interface QuestionAnswerAreaProps {
  // Without it, nothing is shown.
  question: Question | undefined
  answer: QuestionAnswer | undefined
  words?: Partial<QuestionsWords> | undefined
  autoFocus?: boolean
  // A typed answer that can't be taken is marked.
  wrong?: boolean
  disabled?: boolean
  typedField?: Ref<TextInputInstance>
  onChange: (answer: QuestionAnswer) => void
  // A press that is the whole answer. Without it, onChange gets it.
  onChoose?: (answer: QuestionAnswer) => void
  onSend?: () => void
  style?: StyleProp<ViewStyle>
}

// What a person answers with: each kind of question has its own control.
export function QuestionAnswerArea({
  question,
  answer,
  words: passedWords,
  autoFocus = false,
  wrong = false,
  disabled = false,
  typedField = null,
  onChange,
  onChoose = onChange,
  onSend = doNothing,
  style,
}: QuestionAnswerAreaProps) {
  const words = useQuestionsWords(passedWords)

  if (question == null) {
    return null
  }

  let chosenText: string | undefined
  let chosenNumber: number | undefined
  let chosenIds: readonly string[] = []

  if (typeof answer == 'string') {
    chosenText = answer
  }

  if (typeof answer == 'number') {
    chosenNumber = answer
  }

  if (Array.isArray(answer)) {
    chosenIds = answer
  }

  return (
    <View style={style}>
      {question.kind == 'one' && (
        <OneChoice
          choices={question.choices}
          chosenId={chosenText}
          disabled={disabled}
          title={question.title}
          onChoose={onChoose}
        />
      )}

      {question.kind == 'many' && (
        <ManyChoices
          choices={question.choices}
          chosenIds={chosenIds}
          disabled={disabled}
          title={question.title}
          onToggle={function toggle(choiceId) {
            onChange(toggleChoice(answer, choiceId))
          }}
        />
      )}

      {question.kind == 'scale' && (
        <ScaleChoice
          chosenStep={chosenNumber}
          disabled={disabled}
          question={question}
          onChoose={onChoose}
        />
      )}

      {question.kind == 'number' && (
        <NumberAnswer
          disabled={disabled}
          lessLabel={words.less}
          moreLabel={words.more}
          number={chosenNumber ?? null}
          question={question}
          ref={typedField}
          onChange={onChange}
          onSend={onSend}
        />
      )}

      {question.kind == 'text' && (
        <TextAnswer
          autoFocus={autoFocus}
          disabled={disabled}
          isWrong={wrong}
          question={question}
          ref={typedField}
          typed={chosenText ?? ''}
          onSend={onSend}
          onType={onChange}
        />
      )}
    </View>
  )
}

function doNothing() {}
