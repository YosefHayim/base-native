import Svg, { Path } from 'react-native-svg'

import { useDesign } from './design-provider'

// A b whose round part is a switch turned on. The thumb is a hole, so the mark
// works on any ground.
export function BrandMark() {
  const design = useDesign()

  return (
    <Svg height={MARK_SIZE} viewBox="0 0 32 32" width={MARK_SIZE}>
      <Path
        d={`${LETTER_B} ${SWITCH_THUMB}`}
        fill={design.foreground}
        fillRule="evenodd"
      />
    </Svg>
  )
}

const MARK_SIZE = 24

const LETTER_B =
  'M4 5a3 3 0 0 1 6 0v6.5h9.25a9.25 9.25 0 0 1 0 18.5H7a3 3 0 0 1-3-3Z'

const SWITCH_THUMB =
  'M13.5 20.75a5.75 5.75 0 1 0 11.5 0a5.75 5.75 0 1 0-11.5 0Z'
