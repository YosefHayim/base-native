import { Button } from 'base-native/button'
import { ButtonGroup, ButtonGroupSeparator } from 'base-native/button-group'

import copy from '@/copy/button-group.json'

export function ButtonGroupSample() {
  return (
    <ButtonGroup entrance="none">
      <Button entrance="none" label={copy.leading} variant="outline" />
      <ButtonGroupSeparator />
      <Button entrance="none" label={copy.trailing} variant="outline" />
      <ButtonGroupSeparator />
      <Button entrance="none" label="Snooze" variant="outline" />
    </ButtonGroup>
  )
}
