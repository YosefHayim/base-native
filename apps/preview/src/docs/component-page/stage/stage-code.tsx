import { useSyncExternalStore } from 'react'

import { writeCodeSample } from '@/docs/playground-section/code-sample'
import { drawWithSettings } from '@/docs/playground-section/drawing'
import type { Playground } from '@/docs/playground-section/playground'
import type { SettingValues } from '@/docs/playground-section/settings'
import { CodeSheet } from './code-sheet'
import { readValuesForCode } from './example-values'
import type { ShownControl } from './first-control'

interface StageCodeProps {
  installCommand: string
  fileName: string
  // The code of the page, as long as no setting is changed.
  codeSample: string
  playground: Playground | null
  changedValues: SettingValues
  shownControl: ShownControl
}

export function StageCode({
  installCommand,
  fileName,
  codeSample,
  playground,
  changedValues,
  shownControl,
}: StageCodeProps) {
  const control = useSyncExternalStore(
    shownControl.follow,
    shownControl.read,
    shownControl.read,
  )

  const hasChanges = Object.keys(changedValues).length > 0
  let sample = codeSample
  let unchangedSample = codeSample

  if (playground != null && hasChanges) {
    const exampleValues = readValuesForCode(playground, control)

    unchangedSample = writeSample(playground, exampleValues)
    sample = writeSample(playground, { ...exampleValues, ...changedValues })
  }

  return (
    <CodeSheet
      fileName={fileName}
      installCommand={installCommand}
      sample={sample}
      unchangedSample={unchangedSample}
    />
  )
}

function writeSample(playground: Playground, values: SettingValues) {
  const drawing = drawWithSettings(playground, values)

  return writeCodeSample(playground, drawing)
}
