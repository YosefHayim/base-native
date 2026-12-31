import { writeWithKitCounts } from '@/docs/catalogue/kit-counts'
import { ActionLink } from '@/docs/shell/action-link'
import { WakingPart } from '@/docs/window/waking-part'
import { CopyCommand } from '@/home/copy-command'

import { Bench, type BenchLook } from './bench'
import { lateSections } from './late-sections'
import words from './words.json'

interface HeroProps {
  look: BenchLook
  onLookChange: (look: BenchLook) => void
}

export function Hero({ look, onLookChange }: HeroProps) {
  return (
    <header id="front-hero">
      <h1>{words.title}</h1>
      <p id="front-introduction">{writeWithKitCounts(words.introduction)}</p>

      <div id="front-actions">
        <ActionLink href="/components" label={words.browse} size="lg" />
        <CopyCommand command={words.command} />
      </div>

      <WakingPart
        name="assistants"
        partProps={{}}
        parts={lateSections}
        placeId="front-assistants"
      />
      <Bench look={look} onLookChange={onLookChange} />
    </header>
  )
}
