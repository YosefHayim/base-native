import { StyleSheet, Text, View } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Entrance } from 'touchmade/entrance'
import { Icon } from 'touchmade/icon'
import type { Question, QuestionAnswers } from 'touchmade/questions-screen'

import copy from '@/copy/team-board.json'

import { facesByName } from './example-people'

type BoardWords = typeof copy.english
type BoardUse = keyof BoardWords['uses']
type BoardColumn = keyof BoardWords['columns']

const boardColumns: BoardColumn[] = [
  'owner',
  'status',
  'due',
  'price',
  'files',
  'place',
]

const signs = {
  orders: 'bag',
  projects: 'puzzle',
  customers: 'people',
  content: 'play',
  owner: 'person',
  status: 'check-circle',
  due: 'calendar',
  price: 'tag',
  files: 'attach',
  place: 'place',
} as const

const boardUses: BoardUse[] = ['orders', 'projects', 'customers', 'content']

export const boardQuestions = listBoardQuestions(copy.english)

function listBoardQuestions(words: BoardWords): Question[] {
  return [
    {
      id: 'use',
      kind: 'one',
      title: words.useTitle,
      choices: boardUses.map(function describeUse(use) {
        return {
          id: use,
          label: words.uses[use].label,
          line: words.uses[use].line,
          sign: <Icon height={24} name={signs[use]} width={24} />,
        }
      }),
    },
    {
      id: 'people',
      kind: 'number',
      title: words.peopleTitle,
      line: words.peopleLine,
      smallest: 1,
      largest: 500,
    },
    {
      id: 'team',
      kind: 'text',
      title: words.teamTitle,
      example: words.teamExample,
      autoComplete: 'organization',
      // Somebody who works alone has no team to name.
      showWhen: function isMoreThanOne({ people }) {
        return Number(people) > 1
      },
    },
    {
      id: 'columns',
      kind: 'many',
      title: words.columnsTitle,
      line: words.columnsLine,
      choices: boardColumns.map(function describeColumn(column) {
        return {
          id: column,
          label: words.columns[column],
          sign: <Icon height={18} name={signs[column]} width={18} />,
        }
      }),
    },
    {
      id: 'experience',
      kind: 'scale',
      title: words.experienceTitle,
      line: words.experienceLine,
      lowLabel: words.experienceLow,
      highLabel: words.experienceHigh,
      optional: true,
    },
  ]
}

interface TeamBoardProps {
  answers: QuestionAnswers
  words?: BoardWords
  // Who works with it, the one who opened it first.
  names?: readonly string[]
}

// Grey lines where nothing is known yet. Every answer replaces some of them.
export function TeamBoard({
  answers,
  words = copy.english,
  names = copy.people,
}: TeamBoardProps) {
  const styles = useStyles(createStyles)
  const { use, people, team, columns, experience } = answers

  // The latest choices, so every press changes the board.
  const shownColumns = boardColumns.filter(function isShown(column) {
    return (
      Array.isArray(columns) && columns.slice(-MOST_COLUMNS).includes(column)
    )
  })

  const peopleCount = Number(people ?? 0)
  const shownPeople = names.slice(0, Math.min(peopleCount, 4))
  const hiddenCount = peopleCount - shownPeople.length
  const isNewHere = typeof experience == 'number' && experience <= 2

  let rows: (string | null)[] = [null, null, null, null]

  if (isBoardUse(use)) {
    rows = words.uses[use].rows
  }

  return (
    <View style={styles.board}>
      <View style={styles.top}>
        <BoardName team={team} use={use} words={words} />

        <View style={styles.people}>
          {shownPeople.map(function showPerson(name, place) {
            return (
              <View key={name} style={place > 0 && styles.laterPerson}>
                <Avatar
                  entrance="pop"
                  name={name}
                  person={facesByName[name]}
                  size="sm"
                />
              </View>
            )
          })}
          {hiddenCount > 0 && (
            <Text style={styles.morePeople}>+{hiddenCount}</Text>
          )}
        </View>
      </View>

      {rows.map(function showRow(name, place) {
        return (
          <View key={name ?? place} style={styles.row}>
            <View style={styles.nameCell}>
              {name == null && (
                <View
                  style={[styles.emptyLine, { width: emptyWidths[place] }]}
                />
              )}
              {name != null && (
                <Entrance preset="rise">
                  <Text numberOfLines={1} style={styles.name}>
                    {name}
                  </Text>
                </Entrance>
              )}
            </View>

            {shownColumns.map(function showCell(column) {
              return (
                <Entrance key={column} preset="grow" style={styles.cell}>
                  <BoardCell
                    column={column}
                    names={names}
                    row={place}
                    words={words}
                  />
                </Entrance>
              )
            })}

            {shownColumns.length == 0 && <View style={styles.emptyCell} />}
          </View>
        )
      })}

      {isNewHere && (
        <Entrance preset="pop" style={styles.tip}>
          <Text style={styles.tipWords}>{words.tip}</Text>
        </Entrance>
      )}
    </View>
  )
}

interface BoardNameProps {
  team: QuestionAnswers[string] | undefined
  use: QuestionAnswers[string] | undefined
  words: BoardWords
}

function BoardName({ team, use, words }: BoardNameProps) {
  const styles = useStyles(createStyles)

  if (typeof team == 'string' && team != '') {
    return (
      <Text numberOfLines={1} style={styles.boardName}>
        {team}
      </Text>
    )
  }

  if (isBoardUse(use)) {
    return (
      <Entrance preset="rise" style={styles.nameRoom}>
        <Text numberOfLines={1} style={styles.boardName}>
          {words.uses[use].label}
        </Text>
      </Entrance>
    )
  }

  return <View style={[styles.emptyLine, styles.emptyName]} />
}

interface BoardCellProps {
  column: BoardColumn
  row: number
  words: BoardWords
  names: readonly string[]
}

function BoardCell({ column, row, words, names }: BoardCellProps) {
  const styles = useStyles(createStyles)
  const { statuses, dueDates, prices, places } = words
  const person = names[row % names.length] ?? ''
  const statusPlace = row % statuses.length
  const status = statuses[statusPlace]
  const isDone = statusPlace == DONE_PLACE

  switch (column) {
    case 'owner':
      return (
        <Avatar
          blinks={false}
          entrance="none"
          name={person}
          person={facesByName[person]}
          size="sm"
        />
      )

    case 'status':
      return (
        <View style={[styles.status, isDone && styles.doneStatus]}>
          <Text style={[styles.statusWords, isDone && styles.doneWords]}>
            {status}
          </Text>
        </View>
      )

    case 'due':
      return <Text style={styles.cellWords}>{dueDates[row]}</Text>

    case 'price':
      return <Text style={styles.cellWords}>{prices[row]}</Text>

    case 'place':
      return <Text style={styles.cellWords}>{places[row]}</Text>

    case 'files':
      return <Icon height={16} name="attach" width={16} />
  }
}

function isBoardUse(use: unknown): use is BoardUse {
  return typeof use == 'string' && use in copy.english.uses
}

// Done is the second status in every language.
const DONE_PLACE = 1
// A fourth one has no room beside the name on a phone.
const MOST_COLUMNS = 3
const emptyWidths = [132, 96, 148, 112]

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    board: {
      height: '100%',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    top: {
      height: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      paddingHorizontal: 16,
    },
    nameRoom: {
      flexShrink: 1,
    },
    boardName: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 17,
      fontWeight: '700',
      letterSpacing: -0.3,
    },
    emptyName: {
      width: 104,
      height: 12,
    },
    people: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    laterPerson: {
      marginStart: -8,
    },
    morePeople: {
      marginStart: 6,
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
    },
    row: {
      height: 40,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 16,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    nameCell: {
      flex: 1,
    },
    name: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '500',
    },
    emptyLine: {
      height: 8,
      maxWidth: '100%',
      borderRadius: 4,
      backgroundColor: design.secondary,
    },
    emptyCell: {
      width: 40,
      height: 8,
      borderRadius: 4,
      backgroundColor: design.secondary,
    },
    cell: {
      width: 52,
      alignItems: 'center',
    },
    cellWords: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    status: {
      width: 50,
      alignItems: 'center',
      paddingVertical: 4,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    doneStatus: {
      backgroundColor: design.primary,
    },
    statusWords: {
      color: design.foreground,
      fontSize: 12,
      fontWeight: '600',
    },
    doneWords: {
      color: design.primaryForeground,
    },
    tip: {
      position: 'absolute',
      top: 88,
      start: 16,
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: design.radiusMedium,
      backgroundColor: design.primary,
    },
    tipWords: {
      color: design.primaryForeground,
      fontSize: 13,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
