import { Avatar, AvatarGroup } from 'touchmade/avatar'
import { Badge } from 'touchmade/badge'
import { EmailCodeScreen } from 'touchmade/email-code-screen'
import { Entrance } from 'touchmade/entrance'
import { ForgotPasswordScreen } from 'touchmade/forgot-password-screen'
import { Illustration } from 'touchmade/illustration'
import { NewPasswordScreen } from 'touchmade/new-password-screen'
import { OfflineOutbox } from 'touchmade/offline-outbox'
import { QuestionsScreen } from 'touchmade/questions-screen'
import { SignInScreen } from 'touchmade/sign-in-screen'
import { SignUpScreen } from 'touchmade/sign-up-screen'
import { Table, TableBody, TableCell, TableRow } from 'touchmade/table'
import { type WelcomePage, WelcomeScreen } from 'touchmade/welcome-screen'
import copy from '@/copy/welcome-screen.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { accountKitParts } from '@/walks/account-kit-parts'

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
  otherKitParts: [
    ...accountKitParts,
    QuestionsScreen,
    EmailCodeScreen,
    ForgotPasswordScreen,
    NewPasswordScreen,
    SignInScreen,
    SignUpScreen,
    OfflineOutbox,
    Entrance,
  ],
  importsByPath: {
    'touchmade/avatar': { Avatar, AvatarGroup },
    'touchmade/badge': { Badge },
    'touchmade/illustration': { Illustration },
    'touchmade/table': { Table, TableBody, TableCell, TableRow },
    'touchmade/welcome-screen': { WelcomeScreen },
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
