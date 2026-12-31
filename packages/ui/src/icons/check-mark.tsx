import { useDesign } from '../design/design-provider'
import { StraightLines } from './straight-lines/straight-lines'

interface CheckMarkProps {
  color?: string
}

const CHECK_MARK_SIZE = 16

export function CheckMark({ color }: CheckMarkProps) {
  const design = useDesign()

  return (
    <StraightLines
      color={color ?? design.foreground}
      height={CHECK_MARK_SIZE}
      lines={[
        [
          [3.2, 8.4],
          [6.4, 11.6],
          [12.8, 4.4],
        ],
      ]}
      squareSide={16}
      thickness={1.5}
      width={CHECK_MARK_SIZE}
    />
  )
}
