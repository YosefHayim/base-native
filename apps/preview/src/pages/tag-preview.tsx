import { Tag } from 'base-native/tag'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/tag.json'

const startingLabels = [copy.design, copy.research]

function ClosableTag({
  label,
  onClose,
}: {
  label: string
  onClose: (label: string) => void
}) {
  function handleClosePress() {
    onClose(label)
  }

  return <Tag label={label} onClose={handleClosePress} />
}

function showClosableTag(row: {
  label: string
  onClose: (label: string) => void
}) {
  return <ClosableTag key={row.label} label={row.label} onClose={row.onClose} />
}

export function TagPreview() {
  const [labels, setLabels] = useState(startingLabels)

  function handleClose(label: string) {
    function keepLabel(current: string) {
      return current != label
    }

    const remaining = labels.filter(keepLabel)

    setLabels(remaining)
  }

  function pickRow(label: string) {
    return { label, onClose: handleClose }
  }

  const rows = labels.map(pickRow)

  return (
    <View style={looks.row}>
      {rows.map(showClosableTag)}
      <Tag label={copy.plain} />
    </View>
  )
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
})
