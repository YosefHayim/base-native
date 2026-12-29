import type { ReactElement } from 'react'
import { StyleSheet, Text, type ViewStyle } from 'react-native'
import { design } from 'touchmade/design'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from 'touchmade/resizable'

import copy from '@/copy/resizable.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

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

export function ResizableCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={resizableCardPictureHeight}
      cardPictureWidth={resizableCardPictureWidth}
    >
      <ResizablePanelGroup entrance="none" style={looks.frame}>
        {resizableParts.map(showResizablePart)}
      </ResizablePanelGroup>
    </FittedCardPicture>
  )
}

const frameBorderWidth = 1

// The frame of the card: 320 wide and 176 tall.
const resizableCardPictureWidth = 320
const resizableCardPictureHeight = 176

const looks = StyleSheet.create({
  frame: {
    width: resizableCardPictureWidth,
    height: resizableCardPictureHeight,
    overflow: 'hidden',
    borderWidth: frameBorderWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
  },
  panelPlain: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: design.background,
  },
  panelMuted: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: design.secondary,
  },
  label: {
    color: design.foreground,
    fontSize: design.labelSize,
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
