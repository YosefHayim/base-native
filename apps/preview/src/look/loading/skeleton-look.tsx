import type { SignName } from '../list/signs'
import { componentParts } from './component-parts'
import { isBlock, isFrame, type Part, SPACE_AROUND } from './moving-parts'

interface SkeletonLookProps {
  name: SignName
}

// Every shape stands where the real one will stand. They are one sheet, cut
// out, so one light passes over all of them together.
export function SkeletonLook({ name }: SkeletonLookProps) {
  const { height, isScreen, parts } = componentParts[name]
  const cutOuts = parts.filter(isBlock).map(cutOut).join('')
  let top = `max(${SPACE_AROUND}px, calc(50% - ${height / 2}px))`

  if (isScreen) {
    top = '0px'
  }

  return (
    <div className="load-look load-plan">
      <div className="load-place" style={{ top, height }}>
        {parts.filter(isFrame).map(function showFrame(frame) {
          return (
            <div
              className="load-frame"
              key={`${frame.x} ${frame.y}`}
              style={{
                left: frame.x,
                top: frame.y,
                width: frame.width,
                height: frame.height,
                borderRadius: frame.corner,
              }}
            />
          )
        })}

        <div className="load-shapes" style={{ clipPath: `path('${cutOuts}')` }}>
          <div className="load-passing-light" />
        </div>
      </div>
    </div>
  )
}

function cutOut({ x, y, width, height, corner }: Part) {
  const round = Math.min(corner, width / 2, height / 2)
  const across = width - round * 2
  const down = height - round * 2
  const turn = `a${round} ${round} 0 0 1`

  return [
    `M${x + round} ${y}`,
    `h${across}${turn} ${round} ${round}`,
    `v${down}${turn} ${-round} ${round}`,
    `h${-across}${turn} ${-round} ${-round}`,
    `v${-down}${turn} ${round} ${-round}z`,
  ].join('')
}
