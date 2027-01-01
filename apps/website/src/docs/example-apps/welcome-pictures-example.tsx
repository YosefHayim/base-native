import { StyleSheet, View } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { OfflineOutbox, type OutboxItem } from 'touchmade/offline-outbox'
import copy from '@/components/screens/welcome-screen/words.json'
import boardCopy from '@/copy/team-board.json'
import { facesByName } from '@/docs/example-apps/example-people'
import { TeamBoard } from '@/docs/example-apps/team-board-example'

const waitingItems: OutboxItem[] = copy.waiting.map(function toItem(waiting) {
  return { ...waiting, state: 'waiting' }
})

export function BoardPicture() {
  return (
    <View style={styles.board}>
      <TeamBoard answers={boardCopy.finishedAnswers} />
    </View>
  )
}

function HebrewBoardPicture() {
  return (
    <View style={styles.board}>
      <TeamBoard
        answers={{
          ...boardCopy.finishedAnswers,
          team: boardCopy.hebrew.teamExample,
        }}
        words={boardCopy.hebrew}
      />
    </View>
  )
}

export function PeoplePicture() {
  return (
    <View style={styles.people}>
      {copy.peopleRows.map(function showRow(names) {
        return (
          <View key={names.join()} style={styles.peopleRow}>
            {names.map(function showPerson(name) {
              return (
                <View key={name} style={styles.person}>
                  <Avatar
                    entrance="pop"
                    name={name}
                    person={facesByName[name]}
                    size="xl"
                  />
                </View>
              )
            })}
          </View>
        )
      })}
    </View>
  )
}

export function OfflinePicture() {
  return (
    <View style={styles.offline}>
      <OfflineOutbox items={waitingItems} online={false} />
    </View>
  )
}

export const hebrewWelcomePages = [
  {
    title: copy.hebrew.boardTitle,
    line: copy.hebrew.boardLine,
    picture: <HebrewBoardPicture />,
  },
  {
    title: copy.hebrew.peopleTitle,
    line: copy.hebrew.peopleLine,
    picture: <PeoplePicture />,
  },
]

export const welcomePages = [
  {
    title: copy.boardTitle,
    line: copy.boardLine,
    picture: <BoardPicture />,
  },
  {
    title: copy.peopleTitle,
    line: copy.peopleLine,
    picture: <PeoplePicture />,
  },
  {
    title: copy.offlineTitle,
    line: copy.offlineLine,
    picture: <OfflinePicture />,
  },
]

const styles = StyleSheet.create({
  board: {
    width: '100%',
    maxWidth: 440,
    height: 350,
    paddingHorizontal: 24,
  },
  people: {
    gap: 22,
  },
  peopleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 28,
  },
  person: {
    transform: [{ scale: 1.25 }],
  },
  offline: {
    width: '100%',
    maxWidth: 440,
    paddingHorizontal: 24,
  },
})
