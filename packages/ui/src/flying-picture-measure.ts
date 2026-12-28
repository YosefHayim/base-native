import type { ViewInstance } from 'react-native'
import type { MeasuredPlaces, PicturePlace } from './flying-picture-way'

export interface PictureViews {
  picture: ViewInstance
  screen: ViewInstance
  room: ViewInstance
}

function measureSeen(
  view: ViewInstance,
  onMeasured: (place: PicturePlace) => void,
) {
  view.measureInWindow(function tell(left, top, width, height) {
    onMeasured({ left, top, width, height })
  })
}

export function measurePlaces(
  { picture, screen, room }: PictureViews,
  onMeasured: (places: MeasuredPlaces | null) => void,
) {
  measureSeen(picture, function measureScreen(seenPicture) {
    measureSeen(screen, function measureRoom(seenScreen) {
      measureSeen(room, function measureRest(seenRoom) {
        screen.measureLayout(
          room,
          function tell(left, top, width, height) {
            onMeasured({
              picture: seenPicture,
              screen: seenScreen,
              room: seenRoom,
              screenAtRest: { left, top, width, height },
              roomSize: { width: seenRoom.width, height: seenRoom.height },
            })
          },
          function giveUp() {
            onMeasured(null)
          },
        )
      })
    })
  })
}
