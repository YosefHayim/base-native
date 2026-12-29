import { ListFooter } from 'touchmade/list-footer'

export function ListFooterCardPicture() {
  function handleLoadMore() {}

  return (
    <ListFooter entrance="none" status="idle" onLoadMore={handleLoadMore} />
  )
}
