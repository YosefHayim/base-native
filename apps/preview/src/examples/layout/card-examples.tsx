import { StyleSheet, Text } from 'react-native'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from 'touchmade/card'
import { design } from 'touchmade/design'
import copy from '@/copy/card.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

function CardHeaderExample() {
  return (
    <Card entrance="none" style={styles.card}>
      <CardHeader>
        <CardTitle>{copy.cardTitle}</CardTitle>
        <CardDescription>{copy.cardDescription}</CardDescription>
        <CardAction>
          <Text style={styles.action}>{copy.cardAction}</Text>
        </CardAction>
      </CardHeader>
    </Card>
  )
}

function FullCard() {
  return (
    <Card entrance="none" style={styles.card}>
      <CardHeader>
        <CardTitle>{copy.cardTitle}</CardTitle>
        <CardDescription>{copy.cardDescription}</CardDescription>
        <CardAction>
          <Text style={styles.action}>{copy.cardAction}</Text>
        </CardAction>
      </CardHeader>

      <CardContent>
        <Text style={styles.message}>{copy.cardMessage}</Text>
      </CardContent>

      <CardFooter>
        <Text style={styles.footer}>{copy.cardFooter}</Text>
      </CardFooter>
    </Card>
  )
}

export function CardExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <ExampleCase api={copy.headerApi} name={copy.headerName} span="half">
          <CardHeaderExample />
        </ExampleCase>

        <ExampleCase api={copy.fullApi} name={copy.fullName} span="half">
          <FullCard />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: design.dialogMaxWidth,
  },
  action: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
  message: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
  footer: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
