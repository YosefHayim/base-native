import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { SearchBar, type SearchBarSize } from 'touchmade/search-bar'

import copy from '@/copy/search-bar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const SHOWN_RECENT_SEARCHES = 3

interface SizeExampleProps {
  placeholder: string
  size: SearchBarSize
}

export function SearchBarExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="third">
          <SizeExample placeholder={copy.smallPlaceholder} size="sm" />
        </ExampleCase>

        <ExampleCase api={copy.mediumApi} name={copy.mediumName} span="third">
          <SizeExample placeholder={copy.mediumPlaceholder} size="md" />
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="third">
          <SizeExample placeholder={copy.largePlaceholder} size="lg" />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <ExampleCase api={copy.busyApi} name={copy.busyName} span="third">
          <LoadingExample />
        </ExampleCase>

        <ExampleCase api={copy.plainApi} name={copy.plainName} span="third">
          <PlainExample />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="third"
        >
          <DisabledExample />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.submitNote} title={copy.submitTitle}>
        <ExampleCase api={copy.submitApi} name={copy.submitName} span="half">
          <RecentSearchesExample />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function SizeExample({ placeholder, size }: SizeExampleProps) {
  const [typedWords, setTypedWords] = useState('')

  return (
    <SearchBar
      entrance="none"
      placeholder={placeholder}
      size={size}
      value={typedWords}
      onChangeText={setTypedWords}
    />
  )
}

function LoadingExample() {
  const [typedWords, setTypedWords] = useState(copy.busyValue)

  return (
    <SearchBar
      entrance="none"
      busy
      words={{ searching: copy.busyLabel }}
      value={typedWords}
      onChangeText={setTypedWords}
    />
  )
}

function PlainExample() {
  const [typedWords, setTypedWords] = useState('')

  return (
    <SearchBar
      entrance="none"
      placeholder={copy.plainPlaceholder}
      showCancel={false}
      value={typedWords}
      onChangeText={setTypedWords}
    />
  )
}

function DisabledExample() {
  function ignoreTyping() {}

  return (
    <SearchBar
      disabled
      entrance="none"
      placeholder={copy.disabledPlaceholder}
      value=""
      onChangeText={ignoreTyping}
    />
  )
}

function RecentSearchesExample() {
  const [typedWords, setTypedWords] = useState('')
  const [recentSearches, setRecentSearches] = useState(copy.recentSearches)

  function rememberSearch(submittedWords: string) {
    if (submittedWords.trim() == '') {
      return
    }

    const olderSearches = recentSearches.filter(function isOther(search) {
      return search != submittedWords
    })
    const newestFirst = [submittedWords, ...olderSearches]

    setRecentSearches(newestFirst.slice(0, SHOWN_RECENT_SEARCHES))
    setTypedWords('')
  }

  return (
    <View style={styles.recent}>
      <SearchBar
        words={{ cancel: copy.submitCancel }}
        entrance="none"
        placeholder={copy.submitPlaceholder}
        value={typedWords}
        onChangeText={setTypedWords}
        onSubmit={rememberSearch}
      />

      <View style={styles.recentList}>
        <Text style={styles.recentTitle}>{copy.recentTitle}</Text>
        {recentSearches.map(function showSearch(search) {
          return (
            <Text key={search} style={styles.recentSearch}>
              {search}
            </Text>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  recent: {
    width: '100%',
    gap: 16,
  },
  recentList: {
    gap: 10,
    minHeight: 104,
  },
  recentTitle: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  recentSearch: {
    color: design.foreground,
    fontSize: 15,
  },
})
