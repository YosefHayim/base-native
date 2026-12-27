import { Redirect } from 'expo-router'

// The sortable table became the data table. Old links still arrive.
export default function SortableTableRoute() {
  return <Redirect href="/components/data-table" />
}
