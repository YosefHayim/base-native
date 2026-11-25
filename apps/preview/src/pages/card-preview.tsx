import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from 'base-native/card'
import { theme } from 'base-native/theme'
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
    maxWidth: theme.dialogMaxWidth,
  },
  action: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  message: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
  footer: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
