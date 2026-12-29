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
        <Table size="sm" style={looks.table} variant="divided">
          <TableHeader>
            <TableRow>
              <TableHead>{words.from}</TableHead>
              <TableHead style={looks.event}>{words.event}</TableHead>
              <TableHead>{words.to}</TableHead>
              <TableHead style={looks.paymentId}>{words.paymentId}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {copy.paymentSteps.map(function showStep(step) {
              return (
                <TableRow key={`${step.from} ${step.event}`}>
                  <TableCell>{step.from}</TableCell>
                  <TableCell style={looks.event}>
                    {eventWords[step.event]}
                  </TableCell>
                  <TableCell>{step.to}</TableCell>
                  <TableCell style={looks.paymentId}>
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

const looks = StyleSheet.create({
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
