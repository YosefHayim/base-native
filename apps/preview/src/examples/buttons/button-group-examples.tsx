import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from 'touchmade/button-group'
import copy from '@/copy/button-group.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { ButtonGroupWithStatus } from '@/examples/buttons/button-group-status-example'

function ButtonGroupRow() {
  return (
    <ButtonGroup entrance="none">
      <ButtonGroupText>{copy.leading}</ButtonGroupText>
      <ButtonGroupSeparator />
      <ButtonGroupText>{copy.trailing}</ButtonGroupText>
    </ButtonGroup>
  )
}

function ButtonGroupColumn() {
  return (
    <ButtonGroup entrance="none" orientation="vertical">
      <ButtonGroupText>{copy.leading}</ButtonGroupText>
      <ButtonGroupSeparator orientation="horizontal" />
      <ButtonGroupText>{copy.trailing}</ButtonGroupText>
    </ButtonGroup>
  )
}

export function ButtonGroupExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.directionNote} title={copy.directionTitle}>
        <ExampleCase api={copy.rowApi} name={copy.rowName} span="half">
          <ButtonGroupRow />
        </ExampleCase>

        <ExampleCase api={copy.columnApi} name={copy.columnName} span="half">
          <ButtonGroupColumn />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.statusNote} title={copy.statusTitle}>
        <ExampleCase api={copy.statusApi} name={copy.statusName} span="half">
          <ButtonGroupWithStatus />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
