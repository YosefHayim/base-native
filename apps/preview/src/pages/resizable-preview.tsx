import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from 'base-native/resizable'
import { theme } from 'base-native/theme'
import type { ReactElement } from 'react'
import { StyleSheet, Text, type ViewStyle } from 'react-native'

import copy from '@/copy/resizable.json'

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

const RESIZABLE_PARTS: readonly ResizablePart[] = [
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

const previewHeight = 176
const previewWidth = 320
const frameBorderWidth = 1

const looks = StyleSheet.create({
  frame: {
    width: previewWidth,
    height: previewHeight,
    overflow: 'hidden',
    borderWidth: frameBorderWidth,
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

export function ResizablePreview() {
  return (
    <ResizablePanelGroup orientation="horizontal" style={looks.frame}>
      {RESIZABLE_PARTS.map(showResizablePart)}
    </ResizablePanelGroup>
  )
}
