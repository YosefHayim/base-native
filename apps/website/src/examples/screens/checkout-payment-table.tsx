import { StyleSheet } from 'react-native'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'touchmade/table'

import copy from '@/copy/checkout-screen.json'
import { ExampleBoard, ExampleGroup } from '@/docs/component-page/example-case'

const eventWords: Readonly<Record<string, string>> = copy.paymentEvents
const paymentIdWords: Readonly<Record<string, string>> = copy.paymentIds

// The kit is tested against the same steps, so this table can't be wrong.
export function CheckoutPaymentTable() {
  const words = copy.paymentTable

  return (
    <ExampleBoard>
      <ExampleGroup note={words.note} title={words.title}>
        <Table size="sm" style={styles.table} variant="divided">
          <TableHeader>
            <TableRow>
              <TableHead>{words.from}</TableHead>
              <TableHead style={styles.event}>{words.event}</TableHead>
              <TableHead>{words.to}</TableHead>
              <TableHead style={styles.paymentId}>{words.paymentId}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {copy.paymentSteps.map(function showStep(step) {
              return (
                <TableRow key={`${step.from} ${step.event}`}>
                  <TableCell>{step.from}</TableCell>
                  <TableCell style={styles.event}>
                    {eventWords[step.event]}
                  </TableCell>
                  <TableCell>{step.to}</TableCell>
                  <TableCell style={styles.paymentId}>
                    {paymentIdWords[step.paymentId]}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  table: {
    width: '100%',
  },
  event: {
    flexGrow: 2,
  },
  paymentId: {
    flexGrow: 1.5,
  },
})
