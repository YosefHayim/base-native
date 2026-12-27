export interface HelpQuestion {
  id: string
  question: string
  answer: string
  // Questions of one topic stand together, such as Classes.
  topic?: string
  // Other words people look for, such as refund.
  otherWords?: readonly string[]
}

export interface HelpTopic {
  // Null for questions without a topic.
  name: string | null
  questions: HelpQuestion[]
}

export interface TextPart {
  // Its first letter in the whole text.
  start: number
  text: string
  isFound: boolean
}

function splitIntoWords(typed: string): string[] {
  return typed
    .toLowerCase()
    .split(' ')
    .filter(function isTyped(word) {
      return word != ''
    })
}

function hasEveryWord(text: string, words: readonly string[]): boolean {
  const lowerText = text.toLowerCase()

  return words.every(function isInText(word) {
    return lowerText.includes(word)
  })
}

// Questions that have the typed words themselves come first. After them come the
// ones where the words are only in the answer.
export function findQuestions(
  questions: readonly HelpQuestion[],
  typed: string,
): HelpQuestion[] {
  const words = splitIntoWords(typed)

  const foundInQuestion = questions.filter(function matchesQuestion(question) {
    return hasEveryWord(question.question, words)
  })

  const foundElsewhere = questions.filter(function matchesTheRest(question) {
    const everything = [
      question.question,
      question.topic ?? '',
      question.answer,
      ...(question.otherWords ?? []),
    ].join(' ')

    return (
      hasEveryWord(everything, words) &&
      foundInQuestion.includes(question) == false
    )
  })

  return [...foundInQuestion, ...foundElsewhere]
}

// Topics stand in the order in which their first question came.
export function groupByTopic(questions: readonly HelpQuestion[]): HelpTopic[] {
  const topics: HelpTopic[] = []

  for (const question of questions) {
    const topicName = question.topic ?? null

    const sameTopic = topics.find(function hasSameName(topic) {
      return topic.name == topicName
    })

    if (sameTopic == null) {
      topics.push({ name: topicName, questions: [question] })
    } else {
      sameTopic.questions.push(question)
    }
  }

  return topics
}

// The sentence that explains why an answer was found, or null when its question
// already shows the words.
export function findSentence(
  { question, answer }: HelpQuestion,
  typed: string,
): string | null {
  const words = splitIntoWords(typed)

  if (words.length == 0 || hasEveryWord(question, words)) {
    return null
  }

  const foundSentence = answer.split('. ').find(function hasAnyWord(sentence) {
    return words.some(function isInSentence(word) {
      return sentence.toLowerCase().includes(word)
    })
  })

  return foundSentence ?? null
}

// Cuts a text so that the typed words can stand out in it.
export function markFoundWords(text: string, typed: string): TextPart[] {
  const words = splitIntoWords(typed)
  const lowerText = text.toLowerCase()
  const parts: TextPart[] = []
  let position = 0

  while (position < text.length) {
    let nextStart = text.length
    let nextEnd = text.length

    for (const word of words) {
      const wordStart = lowerText.indexOf(word, position)

      if (wordStart != -1 && wordStart < nextStart) {
        nextStart = wordStart
        nextEnd = wordStart + word.length
      }
    }

    if (nextStart > position) {
      parts.push({
        start: position,
        text: text.slice(position, nextStart),
        isFound: false,
      })
    }

    if (nextEnd > nextStart) {
      parts.push({
        start: nextStart,
        text: text.slice(nextStart, nextEnd),
        isFound: true,
      })
    }

    position = nextEnd
  }

  return parts
}
