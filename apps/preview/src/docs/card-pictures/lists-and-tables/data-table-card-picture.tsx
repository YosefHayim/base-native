import { StyleSheet, View } from 'react-native'
import {
  DataTable,
  type DataTableColumn,
  DataTableGrid,
} from 'touchmade/data-table'

import copy from '@/copy/data-table.json'

interface Bill {
  id: string
  customer: string
  amount: number
}

export function DataTableCardPicture() {
  return (
    <View style={styles.plate}>
      <DataTable
        columns={columns}
        defaultSelectedIds={chosenBills}
        defaultSort={{ columnId: 'amount', direction: 'descending' }}
        entrance="none"
        label={copy.showcaseTitle}
        pageSize={3}
        rows={bills}
        selectable
        size="sm"
      >
        <DataTableGrid />
      </DataTable>
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    width: 232,
  },
})

const chosenBills = ['juniper']

const bills: readonly Bill[] = [
  { id: 'harbor', customer: 'Harbor Clinic', amount: 940 },
  { id: 'juniper', customer: 'Juniper', amount: 1275 },
  { id: 'lumen', customer: 'Lumen Optics', amount: 1860 },
]

const columns: readonly DataTableColumn<Bill>[] = [
  { id: 'customer', heading: copy.customer, width: 104 },
  {
    id: 'amount',
    heading: copy.amount,
    kind: 'number',
    formatValue: writeWholeEuros,
    width: 82,
  },
]

const wholeEuros = new Intl.NumberFormat('en', {
  currency: 'EUR',
  maximumFractionDigits: 0,
  style: 'currency',
})

function writeWholeEuros(amount: string | number) {
  return wholeEuros.format(Number(amount))
}
