import type { WindowLook, WindowRulesProps } from './window-look'

const NAMES_WITHOUT_UNIT = ['flex', 'flexGrow', 'flexShrink', 'opacity']

// A page is built ahead of time, before its window is known. Media rules let
// the browser pick the right look in the very first drawing.
export function WindowRules({ id, windowLooks }: WindowRulesProps) {
  const rules = windowLooks.map(function writeRule({ below, look }) {
    const lines = Object.entries(look).map(writeLine)

    return `@media (width < ${below}px){#${id}{${lines.join(';')}}}`
  })

  return <style>{rules.join('')}</style>
}

export function useWindowLooks(_windowLooks: readonly WindowLook[]) {
  return null
}

function writeLine([styleName, setting]: [string, unknown]): string {
  const cssName = writeCssName(styleName)

  if (
    typeof setting == 'number' &&
    NAMES_WITHOUT_UNIT.includes(styleName) == false
  ) {
    return `${cssName}:${setting}px`
  }

  return `${cssName}:${setting}`
}

// paddingInline becomes padding-inline.
function writeCssName(styleName: string): string {
  const letters = [...styleName].map(function separateWords(letter) {
    if (letter == letter.toLowerCase()) {
      return letter
    }

    return `-${letter.toLowerCase()}`
  })

  return letters.join('')
}
