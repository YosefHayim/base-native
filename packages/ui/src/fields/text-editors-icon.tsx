import Svg, { Path } from 'react-native-svg'

import { Icon, type IconName } from '../icons/icon'
import type { EditorFormat } from './text-editors-changes'

export type EditorButtonName =
  EditorFormat | 'image' | 'undo' | 'redo' | 'read' | 'write'

interface EditorIconProps {
  name: EditorButtonName
  color: string
}

export function EditorIcon({ name, color }: EditorIconProps) {
  const iconName = readKitIconName(name)

  if (iconName != null) {
    return (
      <Icon
        color={color}
        height={ICON_SIZE}
        name={iconName}
        width={ICON_SIZE}
      />
    )
  }

  return (
    <Svg fill="none" height={ICON_SIZE} viewBox="0 0 24 24" width={ICON_SIZE}>
      <Path
        d={readLetterPath(name)}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={readStrokeWidth(name)}
      />
    </Svg>
  )
}

const ICON_SIZE = 20

function readKitIconName(name: EditorButtonName): IconName | null {
  switch (name) {
    case 'bulletList':
      return 'list'
    case 'code':
      return 'code'
    case 'link':
      return 'link'
    case 'image':
      return 'picture'
    case 'undo':
      return 'undo'
    case 'redo':
      return 'redo'
    case 'read':
      return 'eye'
    case 'write':
      return 'edit'
    default:
      return null
  }
}

function readStrokeWidth(name: EditorButtonName): number {
  if (name == 'bold') {
    return 2.25
  }

  return 1.5
}

function readLetterPath(name: EditorButtonName): string {
  switch (name) {
    case 'bold':
      return 'M7.5 5h5.25a3.4 3.4 0 0 1 0 6.8H7.5zM7.5 11.8h6a3.6 3.6 0 0 1 0 7.2h-6z'
    case 'italic':
      return 'M10.5 5h6.5M7 19h6.5M14 5l-4 14'
    case 'strike':
      return 'M16.5 8.25C16.2 6.1 14.4 5 12 5S7.6 6.3 7.6 8.5c0 1.6 1 2.7 2.9 3.5M4.5 12h15M7.2 15.5c.3 2.2 2.2 3.5 4.8 3.5s4.7-1.4 4.7-3.6c0-1.4-.7-2.5-2-3.4'
    case 'heading':
      return 'M6.5 5v14M17.5 5v14M6.5 12h11'
    case 'orderedList':
      return 'M10 7h10M10 17h10M4 5.25L5.5 4.5V9M4 15.6c.2-.7.8-1.1 1.5-1.1.9 0 1.5.6 1.5 1.3 0 1.1-3 1.7-3 3.7h3'
    case 'quote':
      return 'M10 7.5c-3 .8-4.5 2.7-4.5 5.5v3.5H10V12H5.6M18.5 7.5c-3 .8-4.5 2.7-4.5 5.5v3.5h4.5V12h-4.4'
    default:
      return ''
  }
}
