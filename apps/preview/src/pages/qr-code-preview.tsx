import { QrCode, type QrCodeSize } from 'base-native/qr-code'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/qr-code.json'

const qrCodeSizes = ['s', 'm', 'l', 'xl'] as const

function SizedQrCode({ size }: { size: QrCodeSize }) {
  return <QrCode size={size} text={copy.sample} />
}

function showSizedQrCode(size: QrCodeSize) {
  return <SizedQrCode key={size} size={size} />
}

export function QrCodePreview() {
  return (
    <View style={looks.stack}>
      <View style={looks.row}>{qrCodeSizes.map(showSizedQrCode)}</View>
      <QrCode text={copy.hello} />
    </View>
  )
}

const looks = StyleSheet.create({
  stack: {
    gap: theme.dialogGap,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: theme.dialogGap,
  },
})
