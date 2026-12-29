import { usePathname } from 'expo-router'
import { useState } from 'react'

import copy from '@/copy/site-header.json'

import {
  catalogueEntries,
  writeWithComponentCount,
} from '@/docs/catalogue/catalogue'
import { componentGroups } from '@/docs/catalogue/component-groups'
import { groupPreviews } from './group-previews'
import { GroupSign } from './group-sign'
import { MenuBoard, MenuEndLink, MenuLink, MenuLive } from './menu-parts'

// The groups of the catalogue. The one under the mouse shows a component that
// can be tried right here.
export function ComponentsPanel() {
  const pathname = usePathname()
  const [markedId, setMarkedId] = useState(findGroupId(pathname))

  return (
    <MenuBoard live={<GroupPreview groupId={markedId} />}>
      {componentGroups.map(function showGroup({ id, title, line, components }) {
        return (
          <MenuLink
            key={id}
            count={components.length}
            href={`/components#${id}`}
            isMarked={id == markedId}
            line={line}
            sign={<GroupSign groupId={id} />}
            title={title}
            onMark={function markGroup() {
              setMarkedId(id)
            }}
          />
        )
      })}
      <MenuEndLink
        href="/components"
        label={writeWithComponentCount(copy.allComponents)}
      />
    </MenuBoard>
  )
}

function GroupPreview({ groupId }: { groupId: string }) {
  const preview = groupPreviews[groupId]

  if (preview == null) {
    return null
  }

  const { href, Sample } = preview

  return (
    <MenuLive key={href} href={href} title={findName(href)}>
      <Sample />
    </MenuLive>
  )
}

function findGroupId(pathname: string) {
  const openGroup = componentGroups.find(function holdsPage({ components }) {
    return components.some(function isOpenPage({ href }) {
      return href == pathname
    })
  })

  return openGroup?.id ?? 'forms'
}

function findName(href: string) {
  const entry = catalogueEntries.find(function leadsHere(component) {
    return component.href == href
  })

  return entry?.name ?? ''
}
