import type { ReactNode } from 'react'
import { expect, waitFor, within } from 'storybook/test'
import { settingsDrawers } from '@/docs/component-page/stage/late-settings-drawer'
import { Stage } from '@/docs/component-page/stage/stage'
import type { Playground } from '@/docs/playground-section/playground'

import en from '@/en.json'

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

// In the phones the component runs in a window of its own. Here it stands on the
// page itself, so a story can press it.
export async function showWithoutPhones() {
  const bar = within(document.body)

  bar.getByRole('button', { name: en.stageWeb }).click()

  await waitFor(function removeThePhones() {
    expect(document.getElementById('stage-pictures')?.children).toHaveLength(0)
    expect(document.getElementById('stage-phones')).toBeNull()
  })

  // A press on "Settings" loads them at once. Here nobody presses, and a busy
  // browser would load them later than a story waits.
  await settingsDrawers.load('settings')
  await bar.findByRole('complementary', { name: en.playgroundSettings })
}
