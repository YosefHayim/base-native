import { ListFooter } from 'touchmade/list-footer'

export function ListFooterSample() {
  function handleLoadMore() {}

  return (
    <ListFooter entrance="none" status="idle" onLoadMore={handleLoadMore} />
  )
}
