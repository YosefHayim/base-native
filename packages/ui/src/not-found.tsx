import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { TextField } from './text-field'
import { theme } from './theme'

type NotFoundKind = 'missing' | 'twoActions' | 'maintenance' | 'search'

interface NotFoundProps {
  kind: NotFoundKind
  code: string
  message: string
  homeLabel: string
  homeNote: string
  supportLabel: string
  searchLabel: string
  searchPlaceholder: string
  searchButtonLabel: string
  entrance?: EntrancePreset
}

interface NotFoundActionsProps {
  kind: NotFoundKind
  homeLabel: string
  supportLabel: string
  onHomePress: () => void
}

interface NotFoundSearchProps {
  kind: NotFoundKind
  searchLabel: string
  searchPlaceholder: string
  searchButtonLabel: string
  typedQuery: string
  onType: (nextTypedText: string) => void
}

function showCode(kind: NotFoundKind, code: string) {
  const isMaintenance = kind == 'maintenance'

  if (isMaintenance) {
    return null
  }

  return <Text style={looks.code}>{code}</Text>
}

function showSupportButton(kind: NotFoundKind, supportLabel: string) {
  const isNotTwoActions = kind != 'twoActions'

  if (isNotTwoActions) {
    return null
  }

  return <Button label={supportLabel} variant="secondary" />
}

function showActions({
  kind,
  homeLabel,
  supportLabel,
  onHomePress,
}: NotFoundActionsProps) {
  const isSearch = kind == 'search'

  if (isSearch) {
    return null
  }

  const supportButton = showSupportButton(kind, supportLabel)

  return (
    <View style={looks.actions}>
      <Button label={homeLabel} onPress={onHomePress} />
      {supportButton}
    </View>
  )
}

function showSearch(search: NotFoundSearchProps) {
  const isNotSearch = search.kind != 'search'

  if (isNotSearch) {
    return null
  }

  return (
    <View style={looks.search}>
      <TextField
        label={search.searchLabel}
        placeholder={search.searchPlaceholder}
        typedText={search.typedQuery}
        onType={search.onType}
      />

      <Button label={search.searchButtonLabel} />
    </View>
  )
}

function showHomeNote(isHomeChosen: boolean, homeNote: string) {
  const isNoteHidden = isHomeChosen == false

  if (isNoteHidden) {
    return null
  }

  return <Text style={looks.note}>{homeNote}</Text>
}

export function NotFound({
  kind,
  code,
  message,
  homeLabel,
  homeNote,
  supportLabel,
  searchLabel,
  searchPlaceholder,
  searchButtonLabel,
  entrance = 'rise',
}: NotFoundProps) {
  const [isHomeChosen, setIsHomeChosen] = useState(false)
  const [typedQuery, setTypedQuery] = useState('')

  function handleHomePress() {
    setIsHomeChosen(true)
  }

  function handleType(nextTypedText: string) {
    setTypedQuery(nextTypedText)
  }

  const codeBlock = showCode(kind, code)
  const actions = showActions({
    kind,
    homeLabel,
    supportLabel,
    onHomePress: handleHomePress,
  })
  const searchBlock = showSearch({
    kind,
    searchLabel,
    searchPlaceholder,
    searchButtonLabel,
    typedQuery,
    onType: handleType,
  })
  const homeNoteBlock = showHomeNote(isHomeChosen, homeNote)

  return (
    <Entrance preset={entrance} style={looks.frame}>
      <View style={looks.screen}>
        {codeBlock}

        <Text style={looks.message}>{message}</Text>

        {actions}

        {searchBlock}

        {homeNoteBlock}
      </View>
    </Entrance>
  )
}

const looks = StyleSheet.create({
  frame: {
    alignSelf: 'center',
    maxWidth: theme.dialogMaxWidth,
    width: '100%',
  },
  screen: {
    alignSelf: 'center',
    alignItems: 'center',
    gap: theme.dialogGap,
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
    padding: theme.dialogPadding,
  },
  code: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  message: {
    alignSelf: 'stretch',
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.actionGap,
  },
  search: {
    alignSelf: 'stretch',
    gap: theme.actionGap,
    width: '100%',
  },
  note: {
    alignSelf: 'stretch',
    color: theme.foreground,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
})
