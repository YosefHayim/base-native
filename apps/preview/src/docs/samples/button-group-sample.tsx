import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from 'base-native/button-group'

import copy from '@/copy/button-group.json'

export function ButtonGroupSample() {
  return (
    <ButtonGroup entrance="none">
      <ButtonGroupText>{copy.leading}</ButtonGroupText>
      <ButtonGroupSeparator />
      <ButtonGroupText>{copy.trailing}</ButtonGroupText>
    </ButtonGroup>
  )
}
