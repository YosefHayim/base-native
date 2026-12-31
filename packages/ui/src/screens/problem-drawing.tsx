import type { StyleProp, ViewStyle } from 'react-native'

import { useDesign } from '../design/touchmade'
import { Icon } from '../icons/icon/icon'
import {
  Illustration,
  type IllustrationSubject,
} from '../illustrations/illustration/illustration'
import type { ProblemKind } from './problem-screen/words'

interface ProblemDrawingProps {
  kind: ProblemKind
  style?: StyleProp<ViewStyle>
}

// A tool and a plug are icons on a box. The others are drawings of their own.
const drawings: Record<ProblemKind, IllustrationSubject | 'tool' | 'plug'> = {
  offline: 'cloud',
  update: 'box',
  maintenance: 'tool',
  'not-found': 'documents',
  broken: 'plug',
}

const ICON_SIDE = 30

// The picture that says which problem this is.
export function ProblemDrawing({ kind, style }: ProblemDrawingProps) {
  const design = useDesign()
  const drawing = drawings[kind]

  if (drawing == 'tool' || drawing == 'plug') {
    return (
      <Illustration entrance="none" subject="box" style={style}>
        <Icon
          color={design.foreground}
          height={ICON_SIDE}
          name={drawing}
          width={ICON_SIDE}
        />
      </Illustration>
    )
  }

  return <Illustration entrance="none" subject={drawing} style={style} />
}
