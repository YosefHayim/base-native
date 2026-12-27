import type { ReactNode } from 'react'
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'
import { useDesign } from 'touchmade/design-provider'
import { IncomingCallScreen } from 'touchmade/incoming-call-screen'
import { softPeople } from 'touchmade/people-soft'
import { PersonDrawing } from 'touchmade/person-drawing'
import { ProfileScreen } from 'touchmade/profile-screen'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'

import copy from '@/copy/profile-screen.json'
import { exampleApp } from '@/docs/example-app'
import { noa } from '@/docs/example-people'
import { PageThemeToggle } from '@/docs/page-theme-toggle'
import { FULL_PHONE_INSETS, PhoneStage } from '@/docs/phone-stage'

import { AvatarWall, DARK_GROUND, LIGHT_GROUND } from './avatar-wall'
import { CommentRow } from './comment-row'
import { PersonAvatar } from './person-avatar'
import { VideoCall } from './video-call'

// As wide as the profile screen cuts its picture.
const PICTURE_SIDE = 80
const WIDEST_PHONE = 366
const ROOM_BESIDE_PHONE = 32

export function PeopleA() {
  const design = useDesign()

  return (
    <ScrollView
      contentContainerStyle={looks.page}
      style={{ backgroundColor: design.secondary }}
    >
      <View style={looks.heading}>
        <View style={looks.theme}>
          <PageThemeToggle label="Dark page" />
        </View>
        <Text style={[looks.title, { color: design.foreground }]}>
          A. Soft light
        </Text>
        <Text style={[looks.line, { color: design.mutedForeground }]}>
          One window on the left lights every face, in the call, on the profile
          and at 24 points.
        </Text>
      </View>

      <View style={looks.phones}>
        <Phone hasLightSigns={true}>
          <VideoCall />
        </Phone>
        <Phone>
          <IncomingCallScreen
            callId="noa"
            insets={FULL_PHONE_INSETS}
            kind="video"
            note="Second call today"
            person={{
              name: 'Noa Levi',
              portrait: (
                <PersonDrawing
                  blinks={true}
                  name="Noa Levi"
                  people={softPeople}
                  person={noa}
                  size={128}
                />
              ),
            }}
            onAccept={exampleApp.opensAnotherScreen}
            onDecline={exampleApp.opensAnotherScreen}
            onReply={exampleApp.opensAnotherScreen}
            onSilence={exampleApp.opensAnotherScreen}
          />
        </Phone>
        <Phone>
          <ProfileScreen
            insets={FULL_PHONE_INSETS}
            numbers={copy.numbers}
            person={copy.person}
            picture={
              <PersonAvatar name="Noa Levi" person={noa} size={PICTURE_SIDE} />
            }
            sections={[
              {
                id: 'firings',
                title: copy.firings.title,
                children: (
                  <ScreenRowGroup>
                    {copy.firings.rows.map(function drawFiring(firing) {
                      return (
                        <ScreenRow
                          key={firing.id}
                          line={firing.line}
                          title={firing.title}
                          value={firing.value}
                        />
                      )
                    })}
                  </ScreenRowGroup>
                ),
              },
            ]}
            onBack={exampleApp.opensAnotherScreen}
            onEdit={exampleApp.opensAnotherScreen}
            onShare={exampleApp.opensAnotherScreen}
          />
        </Phone>
      </View>

      <AvatarWall ground={LIGHT_GROUND} />
      <AvatarWall ground={DARK_GROUND} />

      <View style={looks.comments}>
        <CommentRow ground={LIGHT_GROUND} />
        <CommentRow ground={DARK_GROUND} />
      </View>
    </ScrollView>
  )
}

interface PhoneProps {
  hasLightSigns?: boolean
  children: ReactNode
}

function Phone({ hasLightSigns = false, children }: PhoneProps) {
  const viewport = useWindowDimensions()
  const width = Math.min(WIDEST_PHONE, viewport.width - ROOM_BESIDE_PHONE)

  return (
    <PhoneStage
      device="iphone"
      hasLightSigns={hasLightSigns}
      isFull={true}
      width={width}
    >
      {children}
    </PhoneStage>
  )
}

const looks = StyleSheet.create({
  page: {
    alignSelf: 'center',
    gap: 32,
    width: '100%',
    maxWidth: 1240,
    paddingHorizontal: 16,
    paddingVertical: 48,
  },
  heading: {
    gap: 8,
    marginBottom: 8,
  },
  theme: {
    position: 'absolute',
    top: 0,
    end: 0,
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
  line: {
    fontSize: 17,
    lineHeight: 26,
  },
  phones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 44,
    marginBottom: 24,
  },
  comments: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
  },
})
