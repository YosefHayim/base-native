import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { Tag } from 'touchmade/tag'
import copy from '@/copy/tag.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
  type ExampleSpan,
} from '@/docs/component-page/example-case'

const NARROW_SPAN: ExampleSpan = 'third'

interface ClosableTagProps {
  label: string
  onClose: (label: string) => void
}

function ClosableTag({ label, onClose }: ClosableTagProps) {
  function handleClosePress() {
    onClose(label)
  }

  return <Tag entrance="none" label={label} onRemove={handleClosePress} />
}

function createStartingLabels(): readonly string[] {
  return [copy.design, copy.research]
}

function ClosableTags() {
  const [labels, setLabels] = useState(createStartingLabels)

  function handleClose(label: string) {
    function keepLabel(current: string) {
      return current != label
    }

    const remaining = labels.filter(keepLabel)

    setLabels(remaining)
  }

  function showClosableTag(label: string) {
    return <ClosableTag key={label} label={label} onClose={handleClose} />
  }

  return <View style={styles.line}>{labels.map(showClosableTag)}</View>
}

function PlainTag() {
  return <Tag entrance="none" label={copy.plain} />
}

export function TagExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.dismissNote} title={copy.dismissTitle}>
        <ExampleCase
          api={copy.closableApi}
          name={copy.closableName}
          span={NARROW_SPAN}
        >
          <ClosableTags />
        </ExampleCase>

        <ExampleCase
          api={copy.plainApi}
          name={copy.plainName}
          span={NARROW_SPAN}
        >
          <PlainTag />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: design.actionGap,
  },
})
