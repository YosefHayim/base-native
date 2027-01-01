import { writeWithKitCounts } from '@/docs/catalogue/kit-counts'
import { ActionLink } from '@/docs/shell/action-link'
import { CopyCommand } from '@/home/copy-command'

import { AssistantMarquee } from './assistant-marquee'
import { Bench, type BenchLook } from './bench'
import words from './words.json'

interface HeroProps {
  look: BenchLook
  onLookChange: (look: BenchLook) => void
}

// The space keeps the two halves apart where they share a line.
const titleStart = `${words.titleStart} `

export function Hero({ look, onLookChange }: HeroProps) {
  return (
    <header id="front-hero">
      <h1>
        {titleStart}
        <span>{words.titleEnd}</span>
      </h1>
      <p id="front-introduction">{writeWithKitCounts(words.introduction)}</p>

      <div id="front-actions">
        <ActionLink href="/components" label={words.browse} size="lg" />
        <CopyCommand command={words.command} />
      </div>

      <AssistantMarquee />
      <Bench look={look} onLookChange={onLookChange} />
    </header>
  )
}
