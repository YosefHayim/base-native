import { Avatar, AvatarGroup } from 'base-native/avatar'
import { Badge } from 'base-native/badge'
import { Illustration } from 'base-native/illustration'
import { Table, TableBody, TableCell, TableRow } from 'base-native/table'
import { type WelcomePage, WelcomeScreen } from 'base-native/welcome-screen'

import copy from '@/copy/welcome-screen.json'
import en from '@/en.json'

import { exampleApp } from '../example-app'
import { createPlayground } from '../playground-section/playground'

const boardWords = { title: copy.boardTitle, line: copy.boardLine }
const peopleWords = { title: copy.peopleTitle, line: copy.peopleLine }

const roomBesideBoard = { paddingHorizontal: 16 }

// Made of the kit's own parts, so the code under the phone works when copied.
const teamBoard = (
  <Table style={roomBesideBoard}>
    <TableBody>
      {copy.boardRows.map(function showJob({ job, person, status }) {
        return (
          <TableRow key={job}>
            <TableCell>{job}</TableCell>
            <TableCell>
              <Avatar name={person} size="sm" />
            </TableCell>
            <TableCell>
              <Badge variant="secondary">{status}</Badge>
            </TableCell>
          </TableRow>
        )
      })}
    </TableBody>
  </Table>
)

const team = (
  <AvatarGroup>
    {copy.boardRows.map(function showPerson({ person }) {
      return <Avatar key={person} name={person} size="xl" />
    })}
  </AvatarGroup>
)

const pagesWithBoard: WelcomePage[] = [
  { ...boardWords, picture: teamBoard },
  { ...peopleWords, picture: team },
]

const pagesWithIllustrations: WelcomePage[] = [
  {
    ...boardWords,
    picture: <Illustration label={null} size="lg" subject="documents" />,
  },
  {
    ...peopleWords,
    picture: <Illustration label={null} size="lg" subject="cloud" />,
  },
]

const pagesWithoutPictures: WelcomePage[] = [boardWords, peopleWords]

export const welcomeScreenPlayground = createPlayground({
  control: WelcomeScreen,
  apiRows: copy.api,
  importsByPath: {
    'base-native/avatar': { Avatar, AvatarGroup },
    'base-native/badge': { Badge },
    'base-native/illustration': { Illustration },
    'base-native/table': { Table, TableBody, TableCell, TableRow },
    'base-native/welcome-screen': { WelcomeScreen },
  },
  isScreen: true,
  start: (
    <WelcomeScreen
      pages={pagesWithBoard}
      onSignIn={exampleApp.opensAnotherScreen}
      onStart={exampleApp.opensAnotherScreen}
    />
  ),
  kinds: {
    pages: {
      type: 'examples',
      examples: {
        [copy.pictureExamples.board]: pagesWithBoard,
        [copy.pictureExamples.illustration]: pagesWithIllustrations,
        [copy.pictureExamples.none]: pagesWithoutPictures,
      },
    },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.germanWords,
      },
    },
    onSignIn: { type: 'handler', handler: exampleApp.opensAnotherScreen },
  },
  dataTypes: { pages: 'WelcomePage[]' },
})
