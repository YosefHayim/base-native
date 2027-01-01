import type { ReactNode } from 'react'
import type { IconName } from 'touchmade/icon'
import { MovingBag } from 'touchmade/moving-icons/bag'
import { MovingBell } from 'touchmade/moving-icons/bell'
import { MovingBookmark } from 'touchmade/moving-icons/bookmark'
import { MovingCheck } from 'touchmade/moving-icons/check'
import { MovingClose } from 'touchmade/moving-icons/close'
import { MovingCopy } from 'touchmade/moving-icons/copy'
import { MovingDelete } from 'touchmade/moving-icons/delete'
import { MovingDownload } from 'touchmade/moving-icons/download'
import { MovingEye } from 'touchmade/moving-icons/eye'
import { MovingHeart } from 'touchmade/moving-icons/heart'
import { MovingLock } from 'touchmade/moving-icons/lock'
import { MovingMenu } from 'touchmade/moving-icons/menu'
import { MovingPlay } from 'touchmade/moving-icons/play'
import { MovingPlus } from 'touchmade/moving-icons/plus'
import { MovingRefresh } from 'touchmade/moving-icons/refresh'
import { MovingSearch } from 'touchmade/moving-icons/search'
import { MovingSend } from 'touchmade/moving-icons/send'
import { MovingStar } from 'touchmade/moving-icons/star'
import { MovingUpload } from 'touchmade/moving-icons/upload'
import { MovingVolume } from 'touchmade/moving-icons/volume'

interface MovingIconState {
  // An icon that is a pair, such as lock and unlock, shows its other half.
  isChanged: boolean
  look: { size: number; strokeWidth?: number }
  presses: number
}

interface MovingIconEntry {
  draw: (state: MovingIconState) => ReactNode
  name: IconName
}

export const movingIcons: readonly MovingIconEntry[] = [
  {
    name: 'bell',
    draw({ look, presses }) {
      return <MovingBell {...look} moveOn={presses} />
    },
  },
  {
    name: 'heart',
    draw({ isChanged, look }) {
      return <MovingHeart {...look} isLiked={isChanged} />
    },
  },
  {
    name: 'star',
    draw({ isChanged, look }) {
      return <MovingStar {...look} isStarred={isChanged} />
    },
  },
  {
    name: 'bookmark',
    draw({ isChanged, look }) {
      return <MovingBookmark {...look} isSaved={isChanged} />
    },
  },
  {
    name: 'delete',
    draw({ look, presses }) {
      return <MovingDelete {...look} moveOn={presses} />
    },
  },
  {
    name: 'check',
    draw({ look, presses }) {
      return <MovingCheck {...look} moveOn={presses} />
    },
  },
  {
    name: 'close',
    draw({ look, presses }) {
      return <MovingClose {...look} moveOn={presses} />
    },
  },
  {
    name: 'plus',
    draw({ look, presses }) {
      return <MovingPlus {...look} moveOn={presses} />
    },
  },
  {
    name: 'copy',
    draw({ look, presses }) {
      return <MovingCopy {...look} moveOn={presses} />
    },
  },
  {
    name: 'download',
    draw({ look, presses }) {
      return <MovingDownload {...look} moveOn={presses} />
    },
  },
  {
    name: 'upload',
    draw({ look, presses }) {
      return <MovingUpload {...look} moveOn={presses} />
    },
  },
  {
    name: 'send',
    draw({ look, presses }) {
      return <MovingSend {...look} moveOn={presses} />
    },
  },
  {
    name: 'refresh',
    draw({ look, presses }) {
      return <MovingRefresh {...look} moveOn={presses} />
    },
  },
  {
    name: 'lock',
    draw({ isChanged, look }) {
      return <MovingLock {...look} isLocked={isChanged == false} />
    },
  },
  {
    name: 'eye',
    draw({ isChanged, look }) {
      return <MovingEye {...look} isShown={isChanged == false} />
    },
  },
  {
    name: 'play',
    draw({ isChanged, look }) {
      return <MovingPlay {...look} isPlaying={isChanged} />
    },
  },
  {
    name: 'volume',
    draw({ isChanged, look }) {
      return <MovingVolume {...look} isMuted={isChanged} />
    },
  },
  {
    name: 'search',
    draw({ look, presses }) {
      return <MovingSearch {...look} moveOn={presses} />
    },
  },
  {
    name: 'menu',
    draw({ look, presses }) {
      return <MovingMenu {...look} moveOn={presses} />
    },
  },
  {
    name: 'bag',
    draw({ look, presses }) {
      return <MovingBag {...look} moveOn={presses} />
    },
  },
]
