interface Choice {
  id: string
  title: string
  // For a title in another language.
  language?: string
}

interface ChoicesProps {
  label: string
  choices: readonly Choice[]
  chosenId: string
  onChoose: (id: string) => void
}

export function Choices({ label, choices, chosenId, onChoose }: ChoicesProps) {
  return (
    <fieldset aria-label={label} className="compare-choices">
      {choices.map(function showChoice({ id, title, language }) {
        return (
          <button
            aria-pressed={id == chosenId}
            key={id}
            lang={language}
            onClick={function choose() {
              onChoose(id)
            }}
            type="button"
          >
            {title}
          </button>
        )
      })}
    </fieldset>
  )
}
