import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from 'base-native/pagination'

import copy from '@/copy/pagination.json'

interface PageLinkPart {
  label: string
  isActive: boolean
}

const PAGE_LINKS: readonly PageLinkPart[] = [
  { label: copy.pageOne, isActive: true },
  { label: copy.pageTwo, isActive: false },
]

function showPageLink(page: PageLinkPart) {
  return (
    <PaginationItem key={page.label}>
      <PaginationLink isActive={page.isActive}>{page.label}</PaginationLink>
    </PaginationItem>
  )
}

export function PaginationPreview() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious>{copy.previous}</PaginationPrevious>
        </PaginationItem>

        {PAGE_LINKS.map(showPageLink)}

        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>

        <PaginationItem>
          <PaginationNext>{copy.next}</PaginationNext>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
