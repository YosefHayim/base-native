import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ThumbMenu } from 'touchmade/thumb-menu'

import copy from '@/copy/thumb-menu.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const MESSAGE_ACTIONS = [
  {
    id: 'reply',
    label: copy.reply,
    icon: 'M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6',
  },
  { id: 'copy', label: copy.copy, icon: 'M9 9h11v11H9ZM15 9V4H4v11h5' },
  {
    id: 'forward',
    label: copy.forward,
    icon: 'm15 7 5 5-5 5m5-5H10a6 6 0 0 0-6 6',
  },
]

const FILE_ACTIONS = [
  { id: 'rename', label: copy.rename, icon: 'M4 20h4L19 9l-4-4L4 16Z' },
  { id: 'copy', label: copy.copy, icon: 'M9 9h11v11H9ZM15 9V4H4v11h5' },
  {
    id: 'download',
    label: copy.download,
    icon: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
  },
  {
    id: 'share',
    label: copy.share,
    icon: 'M12 15V3M8 7l4-4 4 4M5 11v10h14V11',
  },
  { id: 'move', label: copy.move, icon: 'M4 12h15m-6-6 6 6-6 6' },
  {
    id: 'delete',
    label: copy.delete,
    icon: 'M4 7h16M10 7V4h4v3M6 7l1 14h10l1-14',
    destructive: true,
  },
]

export function ThumbMenuExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.examplesNote} title={copy.examplesTitle}>
        <ExampleCase api={copy.messageApi} name={copy.messageName} span="third">
          <Held
            actions={MESSAGE_ACTIONS}
            detail={copy.messageSender}
            words={copy.message}
          />
        </ExampleCase>

        <ExampleCase api={copy.fileApi} name={copy.fileName} span="third">
          <Held
            actions={FILE_ACTIONS}
            detail={copy.fileDetail}
            words={copy.file}
          />
        </ExampleCase>

        <ExampleCase api={copy.offApi} name={copy.offName} span="third">
          <Held
            actions={FILE_ACTIONS}
            detail={copy.fileDetail}
            disabled
            words={copy.off}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

interface HeldProps {
  words: string
  detail: string
  actions: typeof FILE_ACTIONS
  disabled?: boolean
}

function Held({ words, detail, actions, disabled = false }: HeldProps) {
  const [pickedWords, setPickedWords] = useState(copy.pickNone)

  function showPicked(id: string) {
    const picked = actions.find(function isPicked(action) {
      return action.id == id
    })

    setPickedWords(`${copy.picked} ${picked?.label}`)
  }

  return (
    <View style={styles.held}>
      <ThumbMenu
        actions={actions}
        disabled={disabled}
        label={words}
        onAction={showPicked}
      >
        <View style={[styles.card, disabled && styles.off]}>
          <Text style={styles.words}>{words}</Text>
          <Text style={styles.detail}>{detail}</Text>
        </View>
      </ThumbMenu>

      {disabled == false && <Text style={styles.detail}>{pickedWords}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  held: {
    width: '100%',
    maxWidth: 240,
    gap: 10,
    alignItems: 'stretch',
  },
  card: {
    gap: 4,
    padding: 14,
    borderRadius: design.radiusLarge,
    borderWidth: 1,
    borderColor: design.border,
    backgroundColor: design.background,
  },
  off: {
    opacity: 0.5,
  },
  words: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  detail: {
    color: design.mutedForeground,
    fontSize: 12,
  },
})
