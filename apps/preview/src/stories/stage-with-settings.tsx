import type { ReactNode } from 'react'

import type { Playground } from '@/docs/playground-section/playground'
import { Stage } from '@/docs/stage/stage'

interface StageWithSettingsProps {
  playground: Playground
  // The example of the page. Without one the plain component stands there.
  showcase?: ReactNode
}

// The stage of a component page after a press on "Settings".
export function StageWithSettings({
  playground,
  showcase,
}: StageWithSettingsProps) {
  return (
    <Stage
      codeSample=""
      description="What the component is for"
      installCommand="npx touchmade add button"
      isSettingsOpen={true}
      path="/components/shown"
      playground={playground}
      showcase={showcase ?? playground.start}
      title="Shown component"
      onSettingsToggle={keepSettingsOpen}
    />
  )
}

function keepSettingsOpen() {}
