import { useLayoutEffect } from 'react'
import { ListPreview } from '@/docs/list-preview/list-preview'
import { ComponentList, type ComponentListProps } from './component-list'

export interface WebsiteListProps extends ComponentListProps {
  // Always the same function. Until it is called, the list is what the build
  // drew, and can't open or close.
  onAwakeChange: (isAwake: boolean) => void
}

// The list, and the card beside it. The card listens to the list, so both wake up
// together.
export function WebsiteList({ onAwakeChange, ...list }: WebsiteListProps) {
  useLayoutEffect(
    function sayThatItIsAwake() {
      onAwakeChange(true)
    },
    [onAwakeChange],
  )

  return (
    <>
      <ComponentList {...list} />
      <ListPreview />
    </>
  )
}
