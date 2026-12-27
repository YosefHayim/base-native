import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from 'base-native/button-group'
import copy from '@/copy/button-group.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { ButtonGroupWithStatus } from '@/pages/button-group-status-sample'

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

export function ButtonGroupPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.directionNote} title={copy.directionTitle}>
        <SampleCase api={copy.rowApi} name={copy.rowName} span="half">
          <ButtonGroupRow />
        </SampleCase>

        <SampleCase api={copy.columnApi} name={copy.columnName} span="half">
          <ButtonGroupColumn />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.statusNote} title={copy.statusTitle}>
        <SampleCase api={copy.statusApi} name={copy.statusName} span="half">
          <ButtonGroupWithStatus />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
