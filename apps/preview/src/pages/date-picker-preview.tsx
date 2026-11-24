import { DatePicker } from 'base-native/date-picker'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/date-picker.json'

type PreviewLayout = 'single' | 'range'

const previewLayouts: readonly PreviewLayout[] = ['single', 'range']

function showPreview(layout: PreviewLayout) {
  return <DatePicker key={layout} labels={copy.labels} layout={layout} />
}

export function DatePickerPreview() {
  return <View style={looks.stack}>{previewLayouts.map(showPreview)}</View>
}

const looks = StyleSheet.create({
  stack: {
    gap: theme.dialogGap,
    width: '100%',
  },
})
