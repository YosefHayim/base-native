import type { ReactElement } from 'react'
import { StyleSheet, Text, type ViewStyle } from 'react-native'
import { design } from 'touchmade/design'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from 'touchmade/resizable'
import copy from '@/copy/resizable.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const PANEL_PART = 'panel' as const
const HANDLE_PART = 'handle' as const
const PLAIN_PANEL = 'plain' as const
const MUTED_PANEL = 'muted' as const
const CENTERED = 'center' as const

type PanelTone = typeof PLAIN_PANEL | typeof MUTED_PANEL

interface PanelPart {
  id: string
  kind: typeof PANEL_PART
  label: string
  tone: PanelTone
}

interface HandlePart {
  id: string
  kind: typeof HANDLE_PART
}

type ResizablePart = PanelPart | HandlePart

const RESIZABLE_PARTS: readonly ResizablePart[] = [
  {
    id: 'leading',
    kind: PANEL_PART,
    label: copy.leadingPanel,
    tone: PLAIN_PANEL,
  },
  { id: 'split', kind: HANDLE_PART },
  {
    id: 'trailing',
    kind: PANEL_PART,
    label: copy.trailingPanel,
    tone: MUTED_PANEL,
  },
]

const frameHeight = 176
const frameWidth = 320
const frameBorderWidth = 1

function pickPanelLook(tone: PanelTone): ViewStyle {
  switch (tone) {
    case PLAIN_PANEL:
      return looks.panelPlain

    case MUTED_PANEL:
      return looks.panelMuted
  }
}

function showResizablePart(part: ResizablePart): ReactElement {
  switch (part.kind) {
    case PANEL_PART: {
      const halfPercent = 50

      return (
        <ResizablePanel
          key={part.id}
          defaultSize={halfPercent}
          style={[looks.panel, pickPanelLook(part.tone)]}
        >
          <Text style={looks.label}>{part.label}</Text>
        </ResizablePanel>
      )
    }

    case HANDLE_PART:
      return <ResizableHandle key={part.id} withHandle />
  }
}

export function ResizableExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.panelsNote} title={copy.panelsTitle}>
        <ExampleCase api={copy.splitApi} name={copy.splitName} span="full">
          <ResizablePanelGroup
            entrance="none"
            orientation="horizontal"
            style={looks.frame}
          >
            {RESIZABLE_PARTS.map(showResizablePart)}
          </ResizablePanelGroup>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  frame: {
    width: '100%',
    maxWidth: frameWidth,
    height: frameHeight,
    overflow: 'hidden',
    borderWidth: frameBorderWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
  },
  panel: {
    alignItems: CENTERED,
    justifyContent: CENTERED,
  },
  panelPlain: {
    backgroundColor: design.background,
  },
  panelMuted: {
    backgroundColor: design.secondary,
  },
  label: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
})
