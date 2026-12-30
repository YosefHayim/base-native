import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import {
  type FloatingTool,
  FloatingToolbar,
  type FloatingToolGroup,
} from 'touchmade/floating-toolbar'

import copy from '@/copy/floating-toolbar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface StageProps {
  isTall?: boolean
  children: ReactNode
}

export function FloatingToolbarExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.groupsApi} name={copy.groupsName} span="half">
          <Stage>
            <FloatingToolbar defaultValue="pencil" groups={PLAIN_GROUPS} />
          </Stage>
        </ExampleCase>

        <ExampleCase api={copy.foldedApi} name={copy.foldedName} span="half">
          <Stage>
            <FloatingToolbar
              defaultFolded
              defaultValue="comment"
              groups={PLAIN_GROUPS}
            />
          </Stage>
        </ExampleCase>

        <ExampleCase api={copy.moreApi} name={copy.moreName} span="half">
          <Stage isTall>
            <FloatingToolbar
              defaultOpen
              defaultValue="color"
              groups={DRAWING_GROUPS}
              moreTools={MORE_TOOLS}
            />
          </Stage>
        </ExampleCase>

        <ExampleCase api={copy.topApi} name={copy.topName} span="half">
          <Stage isTall>
            <FloatingToolbar
              defaultValue="select"
              groups={DRAWING_GROUPS}
              moreTools={MORE_TOOLS}
              side="top"
            />
          </Stage>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function Stage({ isTall = false, children }: StageProps) {
  return (
    <View style={[styles.stage, isTall && styles.tallStage]}>{children}</View>
  )
}

function actNowhere() {}

const HISTORY: FloatingToolGroup = {
  id: 'history',
  tools: [
    { id: 'undo', label: copy.undo, icon: 'undo', onPress: actNowhere },
    { id: 'redo', label: copy.redo, icon: 'redo', onPress: actNowhere },
  ],
}

const PLAIN_GROUPS: FloatingToolGroup[] = [
  {
    id: 'draw',
    tools: [
      { id: 'pencil', label: copy.pencil, icon: 'edit' },
      { id: 'comment', label: copy.comment, icon: 'comment' },
    ],
  },
  HISTORY,
]

const DRAWING_GROUPS: FloatingToolGroup[] = [
  {
    id: 'draw',
    tools: [
      { id: 'select', label: copy.select, icon: 'scan' },
      { id: 'pencil', label: copy.pencil, icon: 'edit' },
      { id: 'color', label: copy.color, icon: 'palette' },
    ],
  },
  HISTORY,
]

const MORE_TOOLS: FloatingTool[] = [
  { id: 'picture', label: copy.picture, icon: 'picture' },
  { id: 'comment', label: copy.comment, icon: 'comment' },
  { id: 'link', label: copy.link, icon: 'link' },
  { id: 'place', label: copy.place, icon: 'pin' },
  { id: 'attach', label: copy.attach, icon: 'attach' },
  { id: 'list', label: copy.list, icon: 'list' },
  { id: 'share', label: copy.share, icon: 'share', onPress: actNowhere },
]

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    height: 84,
  },
  tallStage: {
    height: 236,
  },
})
