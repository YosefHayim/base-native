import { useState } from 'react'
import { StyleSheet } from 'react-native'
import { Alert, AlertDescription, AlertTitle } from 'touchmade/alert'
import copy from '@/copy/alert.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface AlertCase {
  api: string
  id: string
  layout: 'stacked' | 'floating' | 'banner'
  message: string
  name: string
  span: 'half' | 'full'
  title: string
  variant: 'default' | 'destructive'
}

const ALERT_CASES: readonly AlertCase[] = [
  {
    api: copy.defaultApi,
    id: 'default',
    layout: 'stacked',
    message: copy.defaultMessage,
    name: copy.defaultCaption,
    span: 'half',
    title: copy.defaultTitle,
    variant: 'default',
  },
  {
    api: copy.destructiveApi,
    id: 'destructive',
    layout: 'stacked',
    message: copy.destructiveMessage,
    name: copy.destructiveCaption,
    span: 'half',
    title: copy.destructiveTitle,
    variant: 'destructive',
  },
  {
    api: copy.floatingApi,
    id: 'floating',
    layout: 'floating',
    message: copy.floatingMessage,
    name: copy.floatingCaption,
    span: 'half',
    title: copy.floatingTitle,
    variant: 'default',
  },
  {
    api: copy.bannerApi,
    id: 'banner',
    layout: 'banner',
    message: copy.bannerMessage,
    name: copy.bannerCaption,
    span: 'full',
    title: copy.bannerTitle,
    variant: 'default',
  },
]

interface AlertCopyProps {
  message: string
  title: string
}

function AlertCopy({ message, title }: AlertCopyProps) {
  return (
    <>
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </>
  )
}

interface AlertExampleProps {
  sample: AlertCase
}

function StackedAlert({ sample }: AlertExampleProps) {
  return (
    <Alert
      entrance="none"
      layout={sample.layout}
      style={looks.fill}
      variant={sample.variant}
    >
      <AlertCopy message={sample.message} title={sample.title} />
    </Alert>
  )
}

function ActionAlert({ sample }: AlertExampleProps) {
  const [isShown, setIsShown] = useState(true)

  function hideAlert() {
    setIsShown(false)
  }

  const isHidden = isShown == false

  if (isHidden) {
    return null
  }

  return (
    <Alert
      confirmLabel={copy.confirm}
      closeLabel={copy.dismiss}
      entrance="none"
      layout={sample.layout}
      onClose={hideAlert}
      style={looks.fill}
      variant={sample.variant}
    >
      <AlertCopy message={sample.message} title={sample.title} />
    </Alert>
  )
}

function showAlertControl(sample: AlertCase) {
  const isStacked = sample.layout == 'stacked'

  if (isStacked) {
    return <StackedAlert sample={sample} />
  }

  return <ActionAlert sample={sample} />
}

function showAlertCase(sample: AlertCase) {
  return (
    <ExampleCase
      key={sample.id}
      api={sample.api}
      name={sample.name}
      span={sample.span}
    >
      {showAlertControl(sample)}
    </ExampleCase>
  )
}

export function AlertExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.layoutsNote} title={copy.layoutsTitle}>
        {ALERT_CASES.map(showAlertCase)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  fill: {
    alignSelf: 'stretch',
    width: '100%',
  },
})
