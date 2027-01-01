import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { DirectionProvider } from 'touchmade/direction'
import {
  FilterBar,
  type FilterChoices,
  FilterClause,
} from 'touchmade/filter-bar'

import copy from '@/copy/filter-bar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const hebrewLabels = {
  addFilter: copy.hebrewAdd,
  remove: copy.hebrewRemove,
  clear: copy.hebrewClear,
  or(earlier: string, last: string) {
    return `${earlier} ${copy.hebrewOr} ${last}`
  },
}

export function FilterBarExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sentencesNote} title={copy.sentencesTitle}>
        <ExampleCase api={copy.homesApi} name={copy.homesName} span="full">
          <HomesExample />
        </ExampleCase>

        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="full">
          <View style={styles.fill}>
            <DirectionProvider direction="rtl" entrance="none">
              <FilterBar
                defaultValue={copy.hebrewChoices}
                entrance="none"
                filters={copy.hebrewFilters}
                words={hebrewLabels}
                subject={copy.hebrewSubject}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.aloneNote} title={copy.aloneTitle}>
        <ExampleCase api={copy.aloneApi} name={copy.aloneName} span="full">
          <ClausesExample />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function fits(chosenValues: readonly string[] | undefined, value: string) {
  return chosenValues == null || chosenValues.includes(value)
}

function writeSummary(count: number) {
  if (count == 1) {
    return copy.oneHome
  }

  return `${count} ${copy.manyHomes}`
}

export function HomesExample() {
  const [choices, setChoices] = useState<FilterChoices>({})

  const shownHomes = copy.homes.filter(function isShown(home) {
    return (
      fits(choices['city'], home.city) &&
      fits(choices['rooms'], home.rooms) &&
      fits(choices['extra'], home.extra)
    )
  })

  return (
    <FilterBar
      entrance="none"
      filters={copy.homesFilters}
      onValueChange={setChoices}
      subject={copy.homesSubject}
      summary={writeSummary(shownHomes.length)}
      value={choices}
    />
  )
}

export function ClausesExample() {
  const [clauses, setClauses] = useState(copy.aloneClauses)

  function bringBack() {
    setClauses(copy.aloneClauses)
  }

  return (
    <View style={styles.clauses}>
      {clauses.map(function showClause(clause) {
        function removeClause() {
          setClauses(
            clauses.filter(function isKept(keptClause) {
              return keptClause != clause
            }),
          )
        }

        return (
          <FilterClause
            fieldLabel={clause.field}
            key={clause.field}
            onRemove={removeClause}
            operatorLabel={clause.operator}
            pickedLabel={clause.picked}
            removeLabel={`${copy.aloneRemove}: ${clause.field}`}
          />
        )
      })}

      {clauses.length == 0 && (
        <Button
          entrance="none"
          label={copy.aloneAgain}
          onPress={bringBack}
          size="sm"
          variant="outline"
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  fill: {
    width: '100%',
  },
  clauses: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    gap: 8,
  },
})
