import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { SearchBar, type SearchBarSize } from 'touchmade/search-bar'

import copy from '@/copy/search-bar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const SHOWN_RECENT_SEARCHES = 3

interface SizeSampleProps {
  placeholder: string
  size: SearchBarSize
}

export function SearchBarPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <SampleCase api={copy.smallApi} name={copy.smallName} span="third">
          <SizeSample placeholder={copy.smallPlaceholder} size="sm" />
        </SampleCase>

        <SampleCase api={copy.mediumApi} name={copy.mediumName} span="third">
          <SizeSample placeholder={copy.mediumPlaceholder} size="md" />
        </SampleCase>

        <SampleCase api={copy.largeApi} name={copy.largeName} span="third">
          <SizeSample placeholder={copy.largePlaceholder} size="lg" />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <SampleCase api={copy.busyApi} name={copy.busyName} span="third">
          <LoadingSample />
        </SampleCase>

        <SampleCase api={copy.plainApi} name={copy.plainName} span="third">
          <PlainSample />
        </SampleCase>

        <SampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="third"
        >
          <DisabledSample />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.submitNote} title={copy.submitTitle}>
        <SampleCase api={copy.submitApi} name={copy.submitName} span="half">
          <RecentSearchesSample />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function SizeSample({ placeholder, size }: SizeSampleProps) {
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

function LoadingSample() {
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

function PlainSample() {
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

function DisabledSample() {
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

function RecentSearchesSample() {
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
    <View style={looks.recent}>
      <SearchBar
        words={{ cancel: copy.submitCancel }}
        entrance="none"
        placeholder={copy.submitPlaceholder}
        value={typedWords}
        onChangeText={setTypedWords}
        onSubmit={rememberSearch}
      />

      <View style={looks.recentList}>
        <Text style={looks.recentTitle}>{copy.recentTitle}</Text>
        {recentSearches.map(function showSearch(search) {
          return (
            <Text key={search} style={looks.recentSearch}>
              {search}
            </Text>
          )
        })}
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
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
