import { createContext, useContext, useState } from 'react'

import { PhoneStage } from '@/docs/phone-stage'
import { ScreenGroundContext } from '@/docs/stage/stage-state'

import { componentParts } from './component-parts'
import type { LoadingWay } from './loading-ways'
import type { LoadedPage, PageLoad } from './page-load'
import { PartsLook } from './parts-look'
import { SignLook } from './sign-look'
import { SkeletonLook } from './skeleton-look'

interface LoadingPage {
  load: PageLoad
  way: LoadingWay
}

export const LoadingPageContext = createContext<LoadingPage | null>(null)

// One phone of the stage. Both show the same page and wait in the same way.
export function LoadingPhone() {
  const ground = useContext(ScreenGroundContext)
  const page = useContext(LoadingPageContext)

  if (ground?.kind != 'phone' || page == null) {
    return null
  }

  return (
    <PhoneStage device={ground.device} width={ground.phoneWidth}>
      <PhoneScreen {...page} />
    </PhoneStage>
  )
}

function PhoneScreen({ load, way }: LoadingPage) {
  const { askedName, moment, shownPage, visit } = load
  const isWaiting = moment == 'looking' || moment == 'lost'
  const isLookShown = isWaiting || moment == 'arriving'

  return (
    <div
      aria-busy={isWaiting}
      className="load-screen"
      data-moment={moment}
      data-way={way}
    >
      {shownPage != null && (
        <ShownComponent
          key={shownPage.visit}
          isWaiting={isWaiting}
          page={shownPage}
        />
      )}

      {isLookShown && way == 'sign' && (
        <SignLook
          key={`sign ${visit}`}
          isArriving={moment == 'arriving'}
          name={askedName}
        />
      )}
      {isLookShown && way == 'skeleton' && <SkeletonLook name={askedName} />}
      {isLookShown && way == 'parts' && (
        <PartsWithLastName name={askedName} lastPage={shownPage} />
      )}
    </div>
  )
}

interface ShownComponentProps {
  page: LoadedPage
  isWaiting: boolean
}

// The old component can't be used any more once its successor was asked for.
function ShownComponent({ page, isWaiting }: ShownComponentProps) {
  const { name, Piece } = page

  return (
    <div aria-hidden={isWaiting} className="load-component" inert={isWaiting}>
      <div
        className="load-middle"
        data-is-screen={componentParts[name].isScreen}
      >
        <div className="load-piece">
          <Piece />
        </div>
      </div>
    </div>
  )
}

interface PartsWithLastNameProps {
  name: PageLoad['askedName']
  lastPage: LoadedPage | null
}

// The new component also becomes the shown one while its parts still fade.
function PartsWithLastName({ name, lastPage }: PartsWithLastNameProps) {
  const [lastName] = useState(lastPage?.name)

  return <PartsLook lastName={lastName} name={name} />
}
