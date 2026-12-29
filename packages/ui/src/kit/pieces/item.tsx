import { Avatar } from 'touchmade/avatar'
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from 'touchmade/item'

const message = { sender: 'Maya Cohen', line: 'Sent you three photos' }

export function ItemPiece() {
  return (
    <Item variant="outline">
      <ItemMedia>
        <Avatar name={message.sender} />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{message.sender}</ItemTitle>
        <ItemDescription>{message.line}</ItemDescription>
      </ItemContent>
    </Item>
  )
}
