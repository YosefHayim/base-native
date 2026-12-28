import { useWasBuiltAhead } from './use-was-built-ahead'

// See component-page-rules.ts for what waits.
const WAITING_MARK = 'data-waits-for-choices'

interface EarlyChoicesProps {
  addressNames: readonly string[]
}

// A page is built without choices. When its link brings some, this keeps the
// usual stage out of sight, so that nobody sees it turn into the chosen one.
export function EarlyChoices({ addressNames }: EarlyChoicesProps) {
  if (useWasBuiltAhead() == false) {
    return null
  }

  return <script>{writeScript(addressNames)}</script>
}

// Call it as soon as the chosen stage is drawn.
export function showLinkedStage() {
  document.documentElement.removeAttribute(WAITING_MARK)
}

function writeScript(addressNames: readonly string[]) {
  return `
{
  const words = new URLSearchParams(location.search)
  const theme = words.get('theme')

  const hasChoices = ${JSON.stringify(addressNames)}.some(function isInAddress(name) {
    return words.has(name)
  })

  if (hasChoices) {
    document.documentElement.setAttribute('${WAITING_MARK}', '')
  }

  if (theme == 'light' || theme == 'dark') {
    document.getElementById('stage-theme').setAttribute('data-theme-scope', theme)
  }
}
`
}
