import type { Consent } from './use-consent'
import { words } from './words'

interface AnswerTextProps {
  consent: Consent
}

// Lies where the question was, so the banner keeps its size. A screen reader
// hears only what is new: first the thank you, later the line below it.
export function AnswerText({ consent }: AnswerTextProps) {
  const { answer, step } = consent

  return (
    <div aria-live="polite" className="consent-answer">
      {answer != null && (
        <>
          <h2>{words.answers[answer].title}</h2>
          <p key={step}>
            {step == 'support' && words.supportQuestion}
            {step != 'support' && words.answers[answer].line}
          </p>
        </>
      )}
    </div>
  )
}
