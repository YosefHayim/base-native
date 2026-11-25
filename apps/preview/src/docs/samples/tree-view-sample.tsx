import { theme } from 'base-native/theme'
import { type TreeBranch, TreeView } from 'base-native/tree-view'

import copy from '@/copy/tree-view.json'

import { FittedSample } from './sample-frame'

export function TreeViewSample() {
  return (
    <FittedSample sampleHeight={treeSampleHeight} sampleWidth={treeSampleWidth}>
      <TreeView
        branches={workshopBranches}
        density="simple"
        entrance="none"
        showsConnectors={false}
        showsMarks={false}
      />
    </FittedSample>
  )
}

// Width of the closed workshop label at 14px medium. The tree does not set it.
const chevronSlotWidth = 16
const platePadding = chevronSlotWidth / 2
const workshopLabelWidth = 67
const copyWidthSlack = 8
const treeSampleWidth =
  platePadding +
  chevronSlotWidth +
  theme.actionGap +
  workshopLabelWidth +
  platePadding +
  copyWidthSlack
const treeSampleHeight = theme.controlHeightSmall

const workshopBranches = [
  {
    children: [
      {
        children: [],
        label: copy.clay,
        mark: copy.clayMark,
      },
      {
        children: [],
        label: copy.glaze,
        mark: copy.glazeMark,
      },
    ],
    label: copy.workshop,
    mark: copy.workshopMark,
  },
] satisfies readonly TreeBranch[]
