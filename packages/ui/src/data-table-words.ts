import type { DataTableFilter } from './data-table-rules'

// Every word the table brings itself. Counts arrive written, such as 1,000.
export interface DataTableLabels {
  search: string
  clearSearch: string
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
  width: string
  narrower: string
  wider: string
  columnOptions: (heading: string) => string
  back: string
  close: string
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
  loading: string
  loadingMore: string
  errorTitle: string
  errorDescription: string
  // Above rows from before, when newer ones did not arrive.
  oldRows: string
  retry: string
  emptyTitle: string
  emptyDescription: string
  noMatchTitle: string
  noMatchDescription: string
}

export const englishLabels: DataTableLabels = {
  search: 'Search',
  clearSearch: 'Clear search',
  filter: 'Filter',
  clearFilters: 'Clear filters',
  removeFilter: writeRemoveFilter,
  contains: 'contains',
  is: 'is',
  atLeast: 'from',
  atMost: 'up to',
  fromDay: 'from',
  byDay: 'by',
  span: writeSpan,
  oneOf: writeOneOf,
  fromDayInstead: 'From this day on',
  byDayInstead: 'By this day',
  from: 'From',
  to: 'To',
  columns: 'Columns',
  hideColumn: 'Hide column',
  width: 'Width',
  narrower: 'Narrower',
  wider: 'Wider',
  columnOptions: writeColumnOptions,
  back: 'Back',
  close: 'Close',
  selectShown: 'Select all rows on this page',
  selectRow: 'Select',
  selectMatching: writeSelectMatching,
  clearSelection: 'Clear selection',
  selected: writeSelected,
  notShown: writeNotShown,
  notOnThisPage: writeNotOnThisPage,
  ascending: 'Ascending',
  descending: 'Descending',
  rows: writeRows,
  range: writeRange,
  previousPage: 'Previous page',
  nextPage: 'Next page',
  loading: 'Loading',
  loadingMore: 'Loading more',
  errorTitle: 'The rows did not arrive',
  errorDescription: 'Check your connection and try again.',
  oldRows: 'The new rows did not arrive',
  retry: 'Try again',
  emptyTitle: 'Nothing here yet',
  emptyDescription: 'New rows appear here.',
  noMatchTitle: 'No match',
  noMatchDescription: 'No row fits the search and filters.',
}

interface FilterWords {
  link: string
  picked: string
}

// Says a filter the way a person would: Amount from 500, Due by May 1.
export function sayFilter(
  filter: DataTableFilter,
  labels: DataTableLabels,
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
  labels: DataTableLabels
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

function writeSpan(from: string, to: string): string {
  return `${from} to ${to}`
}

function writeOneOf(choices: readonly string[]): string {
  const lastChoice = choices.at(-1) ?? ''

  if (choices.length < 2) {
    return lastChoice
  }

  const firstChoices = choices.slice(0, -1).join(', ')

  return `${firstChoices} or ${lastChoice}`
}

function writeRemoveFilter(heading: string): string {
  return `Remove the filter on ${heading}`
}

function writeColumnOptions(heading: string): string {
  return `Options for ${heading}`
}

function writeSelectMatching(count: string): string {
  return `Select all ${count}`
}

function writeSelected(count: string): string {
  return `${count} selected`
}

function writeNotShown(count: string): string {
  return `${count} hidden by filters`
}

function writeNotOnThisPage(count: string): string {
  return `${count} not on this page`
}

function writeRows(count: string): string {
  if (count == '1') {
    return '1 row'
  }

  return `${count} rows`
}

function writeRange(from: string, to: string, count: string): string {
  return `${from}–${to} of ${count}`
}
