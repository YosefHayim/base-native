import { Path } from 'react-native-svg'

interface SoftShapeProps {
  path: string
  color: string
  // How far its edge runs out.
  blur: number
}

const EDGE_STEPS = [
  1, 0.92, 0.84, 0.76, 0.68, 0.6, 0.52, 0.44, 0.36, 0.28, 0.2, 0.12, 0.05,
]

// Something out of focus. A phone draws no blur filter, so the edge fades in
// thin steps instead.
export function SoftShape({ path, color, blur }: SoftShapeProps) {
  return (
    <>
      {EDGE_STEPS.map(function drawStep(step) {
        return (
          <Path
            d={path}
            fill="none"
            key={step}
            stroke={color}
            strokeLinejoin="round"
            strokeOpacity={0.27}
            strokeWidth={blur * 2.8 * step}
          />
        )
      })}
      <Path d={path} fill={color} />
    </>
  )
}
