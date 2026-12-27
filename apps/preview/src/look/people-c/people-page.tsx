import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { inkPeople } from 'touchmade/people-ink'

import { AvatarSheet } from './avatar-sheet'
import { CommentRow } from './comment-row'
import { EveryChoice } from './every-choice'
import { IncomingCall, Profile, VideoCall } from './phones'
import { SamePerson } from './same-person'

const NARROW_WINDOW = 700
const PAGE_COLOR = '#f4f4f5'
const inkDesign = createDesign({ people: inkPeople })

// Direction C: a pen line that swells and thins over quiet washes of tone. The
// people come from the kit.
export function PeoplePage() {
  const { width } = useWindowDimensions()
  let padding = 48

  if (width < NARROW_WINDOW) {
    padding = 16
  }

  return (
    <ScrollView
      contentContainerStyle={[looks.page, { padding }]}
      style={looks.paper}
    >
      <DesignProvider colorMode="light" design={inkDesign}>
        <View style={looks.sheet} testID="sheet">
          <View style={looks.row}>
            <VideoCall />
            <IncomingCall />
            <Profile />
          </View>
          <SamePerson />
          <View style={looks.row}>
            <AvatarSheet isDark={false} />
            <AvatarSheet isDark={true} />
          </View>
          <CommentRow />
        </View>
        <EveryChoice />
      </DesignProvider>

      <DesignProvider colorMode="dark" design={inkDesign}>
        <View style={looks.row} testID="dark-phones">
          <IncomingCall hasLightSigns={true} />
          <Profile hasLightSigns={true} />
        </View>
      </DesignProvider>
    </ScrollView>
  )
}

const looks = StyleSheet.create({
  paper: {
    backgroundColor: PAGE_COLOR,
  },
  page: {
    alignItems: 'center',
    gap: 56,
  },
  sheet: {
    alignItems: 'center',
    gap: 48,
    maxWidth: '100%',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 48,
  },
})
