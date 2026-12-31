import { ActionLink } from '@/docs/shell/action-link'
import { CopyCommand } from '@/home/copy-command'

import words from './words.json'

// The two ways on: look at everything, or take the first component.
export function StartButtons() {
  return (
    <div className="compare-start">
      <ActionLink href="/components" label={words.hero.browse} size="lg" />
      <CopyCommand command={words.hero.command} />
    </div>
  )
}
