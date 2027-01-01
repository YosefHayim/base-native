import type { Consent } from './use-consent'
import { words } from './words'

interface AnswerTextProps {
  consent: Consent
}

// Lies where the question was, so the banner keeps its size. A screen reader
// reads it out.
export function AnswerText({ consent }: AnswerTextProps) {
  const { answer } = consent

  return (
    <div aria-live="polite" className="consent-answer">
      {answer != null && (
        <>
          <h2>{words.answers[answer].title}</h2>
          <p>{words.answers[answer].line}</p>
        </>
      )}
    </div>
  )
}
