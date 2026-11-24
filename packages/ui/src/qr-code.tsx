import { View } from 'react-native'
import Svg, { Rect } from 'react-native-svg'

import { readQrModules } from './qr-code-logic'
import { theme } from './theme'

export type QrCodeSize = 's' | 'm' | 'l' | 'xl'

function readQrCodeSide(size: QrCodeSize): number {
  switch (size) {
    case 's':
      return 96

    case 'm':
      return 128

    case 'l':
      return 160

    case 'xl':
      return 192
  }
}

interface QrCodeProps {
  text: string
  size?: QrCodeSize
}

interface QrCell {
  key: string
  x: number
  y: number
}

function showQrCell(cell: QrCell) {
  return (
    <Rect
      key={cell.key}
      fill={theme.foreground}
      height={1}
      width={1}
      x={cell.x}
      y={cell.y}
    />
  )
}

export function QrCode({ size = 'm', text }: QrCodeProps) {
  const side = readQrCodeSide(size)
  const modules = readQrModules(text)
  const quietModules = 4
  const drawnModules = modules.side + quietModules * 2
  const cells: QrCell[] = []

  for (let y = 0; y < modules.dark.length; y += 1) {
    const line = modules.dark[y]
    const isLineMissing = line == null

    if (isLineMissing) {
      continue
    }

    for (let x = 0; x < line.length; x += 1) {
      const isDark = line[x] == true

      if (isDark == false) {
        continue
      }

      cells.push({
        key: `${x}-${y}`,
        x: x + quietModules,
        y: y + quietModules,
      })
    }
  }

  return (
    <View
      style={{
        backgroundColor: theme.background,
        height: side,
        width: side,
      }}
    >
      <Svg
        height={side}
        viewBox={`0 0 ${drawnModules} ${drawnModules}`}
        width={side}
      >
        {cells.map(showQrCell)}
      </Svg>
    </View>
  )
}
