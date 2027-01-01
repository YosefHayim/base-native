import type { ReactNode } from 'react'
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import { PhotoPile } from 'touchmade/photo-pile'

import copy from '@/copy/photo-pile.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface SceneProps {
  sky: string
  children: ReactNode
}

// Drawn photos. Their colors are those of the place, in light and in dark.
function Scene({ sky, children }: SceneProps) {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 100 120"
      width="100%"
    >
      <Rect fill={sky} height={120} width={100} />
      {children}
    </Svg>
  )
}

const harbour = (
  <Scene sky="#f3d9c4">
    <Circle cx={68} cy={40} fill="#fdf1d8" r={11} />
    <Path d="M0 62C18 40 34 44 52 56S84 46 100 40V72H0Z" fill="#8f8aa0" />
    <Path d="M0 66C20 56 40 64 60 66S86 58 100 62V74H0Z" fill="#5d6480" />
    <Rect fill="#3f6f8c" height={52} width={100} y={70} />
    <Path d="M58 78h22M62 85h16M66 93h10" stroke="#f6dfc0" strokeWidth={1.4} />
    <Path d="M18 96h30l-5 8H24Z" fill="#f4efe6" />
    <Path d="M32 66v30M32 68l13 24H32Z" fill="#fbf8f1" stroke="#2c3b4c" />
  </Scene>
)

const levada = (
  <Scene sky="#cfe3dc">
    <Path d="M0 50L34 18 62 48 80 34 100 52V120H0Z" fill="#7fa58e" />
    <Path d="M0 62C30 46 56 74 100 56V120H0Z" fill="#4c7a5c" />
    <Path d="M0 84C34 72 62 96 100 82V120H0Z" fill="#2f5941" />
    <Path
      d="M42 120C46 100 68 96 60 80h4C78 96 66 102 74 120Z"
      fill="#9fc8cf"
    />
    <Path
      d="M30 120C36 102 60 94 57 80h3C68 96 46 102 46 120Z"
      fill="#cdb592"
    />
    <Circle cx={18} cy={92} fill="#234733" r={13} />
    <Circle cx={90} cy={100} fill="#234733" r={17} />
  </Scene>
)

const summit = (
  <Scene sky="#35406b">
    <Rect fill="#7d6387" height={20} width={100} y={34} />
    <Rect fill="#d98a76" height={14} width={100} y={52} />
    <Circle cx={50} cy={66} fill="#ffd9a0" r={13} />
    <Path d="M0 66q12-8 25 0t25 0 25 0 25 0v54H0Z" fill="#f1d3cb" />
    <Path d="M0 82q16-10 33 0t34 0 33 0v38H0Z" fill="#e3c4ca" />
    <Path d="M0 74L22 56l12 20 10-6 18 50H0Z" fill="#2a2440" />
    <Path d="M70 120L86 80l14 10v30Z" fill="#3a3054" />
  </Scene>
)

const pools = (
  <Scene sky="#bfdcea">
    <Rect fill="#2f7fa3" height={80} width={100} y={40} />
    <Path d="M6 52h24M52 48h30M34 60h18" stroke="#eaf6f8" strokeWidth={1.2} />
    <Path d="M0 76C16 66 30 80 46 74S80 62 100 72V120H0Z" fill="#2e3338" />
    <Path d="M14 86c14-8 40-6 44 4s-18 18-36 14S4 92 14 86Z" fill="#6fc2bd" />
    <Path d="M64 96c10-6 28-4 28 4s-14 12-24 10-10-10-4-14Z" fill="#8ed3c9" />
    <Path d="M62 40l8-22 8 9 10-15 12 28Z" fill="#43545c" />
  </Scene>
)

const market = (
  <Scene sky="#8a4f3a">
    <Rect fill="#c98a5a" height={76} width={100} y={44} />
    <Path d="M0 44h100M0 74h100M0 102h100" stroke="#a96c42" />
    <Circle cx={50} cy={78} fill="#f2e8d8" r={33} />
    <Circle cx={50} cy={78} fill="#e3d3bb" r={26} />
    <Circle cx={40} cy={70} fill="#e8a13c" r={11} />
    <Circle cx={60} cy={73} fill="#c8463d" r={11} />
    <Circle cx={47} cy={89} fill="#7c2f55" r={10} />
    <Path d="M62 90c6-10 16-6 14 2s-12 8-14-2Z" fill="#8cab47" />
    <Path d="M40 59q4-7 10-6-3 7-10 6Z" fill="#4f7a3a" />
    <Path d="M12 8h16l-2 20q-6 6-12 0Z" fill="#f4e4c4" />
  </Scene>
)

const house = (
  <Scene sky="#a9d0e6">
    <Path d="M0 88C30 72 70 76 100 84V120H0Z" fill="#5f8f4e" />
    <Path d="M14 96L50 22 86 96Z" fill="#b89258" />
    <Path d="M28 96L50 46 72 96Z" fill="#f6f1e7" />
    <Path d="M28 96L50 46 72 96" fill="none" stroke="#2f6aa8" strokeWidth={3} />
    <Path d="M43 96V76h14v20Z" fill="#c8463d" />
    <Circle cx={50} cy={65} fill="#2f6aa8" r={4} />
    <Circle cx={18} cy={104} fill="#d96a86" r={7} />
    <Circle cx={28} cy={109} fill="#e8a13c" r={5} />
    <Circle cx={80} cy={105} fill="#7d8fd0" r={8} />
  </Scene>
)

const street = (
  <Scene sky="#141a33">
    <Circle cx={52} cy={20} fill="#f4ecd0" r={6} />
    <Path d="M0 14L40 46V92L0 120Z" fill="#2b2f4d" />
    <Path d="M100 8L62 46V92L100 120Z" fill="#33304f" />
    <Path d="M40 92h22l38 28H0Z" fill="#4a4356" />
    <Path d="M8 46l10 6v14L8 62ZM24 57l8 5v11l-8-3Z" fill="#f2b85c" />
    <Path d="M90 40l-10 8v15l10-6ZM74 60l-7 4v10l7-3Z" fill="#f2b85c" />
    <Path d="M2 34Q50 62 98 30" fill="none" stroke="#8d86a8" />
    <Circle cx={26} cy={45} fill="#ffd98a" r={2.5} />
    <Circle cx={50} cy={48} fill="#ffd98a" r={2.5} />
    <Circle cx={74} cy={43} fill="#ffd98a" r={2.5} />
  </Scene>
)

// In the order of the words in the copy file. The last one lies on top.
const PICTURES = [market, levada, pools, house, street, summit, harbour]

export const MADEIRA_PHOTOS = copy.photos.map(
  function addPicture(photo, position) {
    return { ...photo, picture: PICTURES[position] }
  },
)

export function PhotoPileShowcase() {
  return (
    <ShowcaseSheet>
      <PhotoPile
        words={{ putsPhotoBack: copy.closeLabel, opensPhoto: copy.openLabel }}
        description={copy.tripDates}
        items={MADEIRA_PHOTOS}
        label={copy.tripName}
      />
    </ShowcaseSheet>
  )
}
