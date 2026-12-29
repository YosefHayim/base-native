import { Button } from 'touchmade/button'
import { ButtonGroup, ButtonGroupSeparator } from 'touchmade/button-group'

export function ButtonGroupPiece() {
  return (
    <ButtonGroup>
      <Button label="Archive" variant="outline" />
      <ButtonGroupSeparator />
      <Button label="Later" variant="outline" />
      <ButtonGroupSeparator />
      <Button label="Answer" variant="outline" />
    </ButtonGroup>
  )
}
