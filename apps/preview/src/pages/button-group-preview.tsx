import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from 'base-native/button-group'

import copy from '@/copy/button-group.json'

export function ButtonGroupPreview() {
  return (
    <ButtonGroup>
      <ButtonGroupText>{copy.leading}</ButtonGroupText>
      <ButtonGroupSeparator />
      <ButtonGroupText>{copy.trailing}</ButtonGroupText>
    </ButtonGroup>
  )
}
