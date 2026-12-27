import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { DesignProvider } from 'touchmade/design-provider'

import { AvatarSheet } from './avatar-sheet'
import { IncomingCall } from './incoming-call'
import { Profile } from './profile'
import { VideoCall } from './video-call'

const NAMES = [
  'Ruth Adler',
  'Kwame Boateng',
  'Hana Sato',
  'Avi Singh',
  'Olga Petrova',
  'Leo Katz',
  'Salma Haddad',
  'Jack Doyle',
  'Aisha Rahman',
  'Andre Brooks',
  'Eitan Shapiro',
  'Luca Ford',
]

const NARROW_WINDOW = 700
const PAGE_COLOR = '#f4f4f5'

// Direction C: a pen line that swells and thins over quiet washes of tone.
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
      <View style={looks.sheet} testID="sheet">
        <DesignProvider colorMode="light">
          <View style={looks.row}>
            <View testID="call">
              <VideoCall />
            </View>
            <View testID="incoming">
              <IncomingCall isDark={false} />
            </View>
            <View testID="profile">
              <Profile isDark={false} />
            </View>
          </View>
        </DesignProvider>

        <View testID="avatars">
          <AvatarSheet isDark={false} names={NAMES} />
        </View>
        <View testID="dark-avatars">
          <AvatarSheet isDark={true} names={NAMES} />
        </View>

        <DesignProvider colorMode="dark">
          <View style={looks.row}>
            <View testID="dark-incoming">
              <IncomingCall isDark={true} />
            </View>
            <View testID="dark-profile">
              <Profile isDark={true} />
            </View>
          </View>
        </DesignProvider>
      </View>
    </ScrollView>
  )
}

const looks = StyleSheet.create({
  paper: {
    backgroundColor: PAGE_COLOR,
  },
  page: {
    alignItems: 'center',
  },
  sheet: {
    alignItems: 'center',
    gap: 56,
    maxWidth: '100%',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 48,
  },
})
