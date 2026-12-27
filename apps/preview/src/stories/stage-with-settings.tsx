import type { Playground } from '@/docs/playground-section/playground'
import { Stage } from '@/docs/stage/stage'

interface StageWithSettingsProps {
  playground: Playground
}

// The stage of a component page after a press on "Settings".
export function StageWithSettings({ playground }: StageWithSettingsProps) {
  return (
    <Stage
      codeSample=""
      description="What the component is for"
      installCommand="npx touchmade add button"
      isSettingsOpen={true}
      path="/components/shown"
      playground={playground}
      showcase={null}
      title="Shown component"
      onSettingsToggle={keepSettingsOpen}
    />
  )
}

function keepSettingsOpen() {}
