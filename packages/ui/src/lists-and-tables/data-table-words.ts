import type { SharedWords } from '../design/language'
import type { DataTableFilter } from './data-table-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    dataTable: DataTableLabels
  }
}

// Every word the table brings itself. Counts arrive written, such as 1,000.
export interface DataTableLabels
  extends Pick<
    SharedWords,
    'back' | 'clearSearch' | 'loading' | 'search' | 'tryAgain'
  > {
  filter: string
  clearFilters: string
  removeFilter: (heading: string) => string
  // The words between a heading and what it is filtered by.
  contains: string
  is: string
  atLeast: string
  atMost: string
  fromDay: string
  byDay: string
  // What it is filtered by, when that is more than one thing.
  span: (from: string, to: string) => string
  oneOf: (choices: readonly string[]) => string
  fromDayInstead: string
  byDayInstead: string
  from: string
  to: string
  columns: string
  hideColumn: string
  narrower: string
  wider: string
  columnOptions: (heading: string) => string
  selectShown: string
  selectRow: string
  selectMatching: (count: string) => string
  clearSelection: string
  selected: (count: string) => string
  notShown: (count: string) => string
  notOnThisPage: (count: string) => string
  ascending: string
  descending: string
  rows: (count: string) => string
  range: (from: string, to: string, count: string) => string
  previousPage: string
  nextPage: string
  loadingMore: string
  errorTitle: string
  errorDescription: string
  // Above rows from before, when newer ones did not arrive.
  oldRows: string
  emptyTitle: string
  emptyDescription: string
  noMatchTitle: string
  noMatchDescription: string
}

export const englishDataTableWords = {
  filter: 'Filter',
  clearFilters: 'Clear filters',
  // Between a heading and what it is filtered by, such as Amount from 500.
  contains: 'contains',
  is: 'is',
  atLeast: 'from',
  atMost: 'up to',
  fromDay: 'from',
  byDay: 'by',
  span(from: string, to: string) {
    return `${from} to ${to}`
  },
  oneOf(choices: readonly string[]) {
    const lastChoice = choices.at(-1) ?? ''

    if (choices.length < 2) {
      return lastChoice
    }

    const firstChoices = choices.slice(0, -1).join(', ')

    return `${firstChoices} or ${lastChoice}`
  },
  // Buttons that turn a chosen day into the first or the last one.
  fromDayInstead: 'From this day on',
  byDayInstead: 'By this day',
  // Over the two fields for the least and the most.
  from: 'From',
  to: 'To',
  columns: 'Columns',
  hideColumn: 'Hide column',
  narrower: 'Narrower',
  wider: 'Wider',
  selectMatching(count: string) {
    return `Select all ${count}`
  },
  selected(count: string) {
    return `${count} selected`
  },
  notShown(count: string) {
    return `${count} hidden by filters`
  },
  notOnThisPage(count: string) {
    return `${count} not on this page`
  },
  rows(count: string) {
    if (count == '1') {
      return '1 row'
    }

    return `${count} rows`
  },
  range(from: string, to: string, count: string) {
    return `${from}–${to} of ${count}`
  },
  loadingMore: 'Loading more',
  errorTitle: 'The rows did not arrive',
  errorDescription: 'Check your connection and try again.',
  oldRows: 'The new rows did not arrive',
  emptyTitle: 'Nothing here yet',
  emptyDescription: 'New rows appear here.',
  noMatchTitle: 'No match',
  noMatchDescription: 'No row fits the search and filters.',
  // Only heard, with a screen reader.
  removeFilter(heading: string) {
    return `Remove the filter on ${heading}`
  },
  columnOptions(heading: string) {
    return `Options for ${heading}`
  },
  selectShown: 'Select all rows on this page',
  selectRow: 'Select',
  clearSelection: 'Clear selection',
  ascending: 'Ascending',
  descending: 'Descending',
  previousPage: 'Previous page',
  nextPage: 'Next page',
}

interface FilterWords {
  link: string
  picked: string
}

type SayingWords = Pick<
  DataTableLabels,
  | 'atLeast'
  | 'atMost'
  | 'byDay'
  | 'contains'
  | 'fromDay'
  | 'is'
  | 'oneOf'
  | 'span'
>

// Says a filter the way a person would: Amount from 500, Due by May 1.
export function sayFilter(
  filter: DataTableFilter,
  labels: SayingWords,
  writeValue: (value: string | number) => string,
): FilterWords {
  switch (filter.kind) {
    case 'text':
      return { link: labels.contains, picked: filter.text }

    case 'choices':
      return { link: labels.is, picked: labels.oneOf(filter.choices) }

    case 'range':
      return saySpan({
        from: filter.least,
        to: filter.most,
        fromWord: labels.atLeast,
        toWord: labels.atMost,
        labels,
        writeValue,
      })

    case 'dates':
      return saySpan({
        from: filter.earliest,
        to: filter.latest,
        fromWord: labels.fromDay,
        toWord: labels.byDay,
        labels,
        writeValue,
      })
  }
}

interface SpanWords {
  from: string | number | null
  to: string | number | null
  fromWord: string
  toWord: string
  labels: SayingWords
  writeValue: (value: string | number) => string
}

function saySpan({
  from,
  to,
  fromWord,
  toWord,
  labels,
  writeValue,
}: SpanWords): FilterWords {
  if (from != null && to != null && from != to) {
    return {
      link: labels.is,
      picked: labels.span(writeValue(from), writeValue(to)),
    }
  }

  if (from != null && to != null) {
    return { link: labels.is, picked: writeValue(from) }
  }

  if (from != null) {
    return { link: fromWord, picked: writeValue(from) }
  }

  return { link: toWord, picked: writeValue(to ?? '') }
}
