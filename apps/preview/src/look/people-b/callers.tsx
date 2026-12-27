import { StyleSheet, View } from 'react-native'
import { PersonOnCall } from 'touchmade/person-drawing'

import { QuietRoom } from '@/docs/call-rooms-example'
import { chosenPeople } from '@/docs/example-people'

const CALLERS = ['Layla Qadir', 'Zola Dube', 'Yael Shapiro', 'Harpreet Sohal']

const callers = chosenPeople.filter(function isCaller({ name }) {
  return CALLERS.includes(name)
})

// Not only Noa can call. Long hair and scarves have to end well down there too.
export function Callers() {
  return (
    <View style={looks.callers} testID="callers">
      {callers.map(function drawCaller({ name, person }) {
        return (
          <View key={name} style={looks.screen}>
            <PersonOnCall name={name} person={person} room={<QuietRoom />} />
          </View>
        )
      })}
    </View>
  )
}

const looks = StyleSheet.create({
  callers: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 20,
  },
  screen: {
    width: 180,
    height: 390,
    borderRadius: 28,
    overflow: 'hidden',
  },
})
