import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from 'base-native/card'
import { design } from 'base-native/design'
import { StyleSheet, Text } from 'react-native'
import copy from '@/copy/card.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

function CardHeaderSample() {
  return (
    <Card entrance="none" style={looks.card}>
      <CardHeader>
        <CardTitle>{copy.cardTitle}</CardTitle>
        <CardDescription>{copy.cardDescription}</CardDescription>
        <CardAction>
          <Text style={looks.action}>{copy.cardAction}</Text>
        </CardAction>
      </CardHeader>
    </Card>
  )
}

function FullCard() {
  return (
    <Card entrance="none" style={looks.card}>
      <CardHeader>
        <CardTitle>{copy.cardTitle}</CardTitle>
        <CardDescription>{copy.cardDescription}</CardDescription>
        <CardAction>
          <Text style={looks.action}>{copy.cardAction}</Text>
        </CardAction>
      </CardHeader>

      <CardContent>
        <Text style={looks.message}>{copy.cardMessage}</Text>
      </CardContent>

      <CardFooter>
        <Text style={looks.footer}>{copy.cardFooter}</Text>
      </CardFooter>
    </Card>
  )
}

export function CardPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <SampleCase api={copy.headerApi} name={copy.headerName} span="half">
          <CardHeaderSample />
        </SampleCase>

        <SampleCase api={copy.fullApi} name={copy.fullName} span="half">
          <FullCard />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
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
