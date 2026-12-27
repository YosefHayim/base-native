import { ProfileScreen } from 'touchmade/profile-screen'

import copy from '@/copy/profile-screen.json'
import { FULL_PHONE_INSETS, PhoneStage } from '@/docs/phone-stage'

import { CommentRow } from './comment-row'
import { noa } from './people'
import { Portrait } from './portrait'

const PICTURE_SIDE = 80

function doNothing() {}

interface ProfileProps {
  isDark: boolean
}

export function Profile({ isDark }: ProfileProps) {
  return (
    <PhoneStage device="iphone" hasLightSigns={isDark} isFull={true}>
      <ProfileScreen
        insets={FULL_PHONE_INSETS}
        numbers={copy.numbers}
        person={copy.person}
        picture={<Portrait blinks={true} person={noa} side={PICTURE_SIDE} />}
        sections={[
          {
            id: 'comments',
            title: 'What people say',
            children: <CommentRow />,
          },
        ]}
        onBack={doNothing}
        onEdit={doNothing}
        onShare={doNothing}
      />
    </PhoneStage>
  )
}
