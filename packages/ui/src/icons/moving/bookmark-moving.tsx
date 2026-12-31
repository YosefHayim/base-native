import { DrawnIcon } from '../drawn-icon'
import { bookmarkShapes } from '../single/bookmark-glyph'
import { IconLayer, IconLayers, type MovingIconLook } from './icon-layers'
import { useIconMove } from './use-icon-move'

interface MovingBookmarkProps extends MovingIconLook {
  isSaved: boolean
}

// The ribbon fills or empties, and unrolls from its top edge.
export function MovingBookmark({
  isSaved,
  size = 24,
  ...look
}: MovingBookmarkProps) {
  const progress = useIconMove(isSaved)
  const unroll = progress.interpolate({
    inputRange: [0, 0.35, 0.75, 1],
    outputRange: [1, 0.6, 1.12, 1],
  })

  return (
    <IconLayers size={size}>
      <IconLayer
        motion={{
          transform: [{ scaleY: unroll }],
          transformOrigin: ['50%', '16.7%', 0],
        }}
      >
        <DrawnIcon
          {...look}
          isFilled={isSaved}
          shapes={bookmarkShapes}
          width={size}
        />
      </IconLayer>
    </IconLayers>
  )
}
