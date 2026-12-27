import { Button } from 'touchmade/button'
import { ButtonGroup, ButtonGroupSeparator } from 'touchmade/button-group'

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
