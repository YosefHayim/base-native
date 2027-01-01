import { Avatar } from 'touchmade/avatar'
import { DashboardScreen } from 'touchmade/dashboard-screen'
import { Entrance } from 'touchmade/entrance'
import { ScreenRow } from 'touchmade/screen-row'

import copy from '@/copy/dashboard-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const dashboardScreenPlayground = createPlayground({
  control: DashboardScreen,
  apiRows: copy.api,
  otherKitParts: [Avatar, Entrance, ScreenRow],
  importsByPath: { 'touchmade/dashboard-screen': { DashboardScreen } },
  isScreen: true,
  start: (
    <DashboardScreen
      greeting="Good morning, Noa"
      parts={[
        {
          kind: 'tasks',
          id: 'to-do',
          title: 'To do',
          tasks: [
            {
              id: 'kiln',
              title: 'Load kiln 2',
              line: 'Glaze firing at 1,220 °C',
            },
            {
              id: 'rent',
              title: 'Pay the rent',
              line: '€1,180, due on Sunday',
              late: true,
            },
          ],
        },
        {
          kind: 'numbers',
          id: 'today',
          numbers: [
            {
              id: 'guests',
              label: 'Guests today',
              amount: '14',
              change: { line: '2 more than last Tuesday', trend: 'up' },
              history: [9, 11, 8, 12, 10, 12, 14],
            },
            { id: 'places', label: 'Free places', amount: '2' },
          ],
        },
      ]}
      updatedAt="8:40"
      onTaskDone={exampleApp.opensAnotherScreen}
    />
  ),
  kinds: {
    onTaskDone: {
      type: 'examples',
      examples: listAnswers(exampleApp.saysNo({ message: copy.taskNotSaved })),
    },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onRefresh: opensScreen,
    onStart: opensScreen,
  },
  dataTypes: { parts: 'DashboardPart[]' },
})
