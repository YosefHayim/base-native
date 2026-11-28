import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from 'base-native/resizable'
import { theme } from 'base-native/theme'
import type { ReactElement } from 'react'
import { StyleSheet, Text, type ViewStyle } from 'react-native'

import copy from '@/copy/resizable.json'

import { FittedSample } from './sample-frame'

type PanelTone = 'plain' | 'muted'

interface PanelPart {
  id: string
  kind: 'panel'
  label: string
  tone: PanelTone
}

interface HandlePart {
  id: string
  kind: 'handle'
}

type ResizablePart = PanelPart | HandlePart

export function ResizableSample() {
  return (
    <FittedSample sampleHeight={176} sampleWidth={320}>
      <ResizablePanelGroup entrance="none" style={looks.frame}>
        {resizableParts.map(showResizablePart)}
      </ResizablePanelGroup>
    </FittedSample>
  )
}

// The preview frame: 320 wide and 176 tall.

const looks = StyleSheet.create({
  frame: {
    width: 320,
    height: 176,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
  panelPlain: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.background,
  },
  panelMuted: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.secondary,
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

function pickPanelLook(tone: PanelTone): ViewStyle {
  switch (tone) {
    case 'plain':
      return looks.panelPlain

    case 'muted':
      return looks.panelMuted
  }
}

function showResizablePart(part: ResizablePart): ReactElement {
  switch (part.kind) {
    case 'panel': {
      const halfPercent = 50

      return (
        <ResizablePanel
          key={part.id}
          defaultSize={halfPercent}
          style={pickPanelLook(part.tone)}
        >
          <Text style={looks.label}>{part.label}</Text>
        </ResizablePanel>
      )
    }

    case 'handle':
      return <ResizableHandle key={part.id} withHandle />
  }
}

const resizableParts: readonly ResizablePart[] = [
  {
    id: 'leading',
    kind: 'panel',
    label: copy.leadingPanel,
    tone: 'plain',
  },
  { id: 'split', kind: 'handle' },
  {
    id: 'trailing',
    kind: 'panel',
    label: copy.trailingPanel,
    tone: 'muted',
  },
]
