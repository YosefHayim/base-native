import { ListPreview } from '@/docs/list-preview/list-preview'
import { ComponentList, type ComponentListProps } from './component-list'

// The list, and the card beside it. The card listens to the list, so both wake up
// together.
export function WebsiteList(props: ComponentListProps) {
  return (
    <>
      <ComponentList {...props} />
      <ListPreview />
    </>
  )
}
