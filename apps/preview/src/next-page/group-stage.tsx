import { type ComponentType, lazy, useState } from 'react'

import { componentGroups } from '@/docs/catalogue/component-groups'
import { HoverLink } from '@/docs/shell/hover-link'

import { WhenInReach } from './when-in-reach'
import words from './words.json'

const STAGE_HEIGHT = 560

// One live part for each group, each a script of its own.
const groupParts: Record<string, ComponentType> = {
  screens: lazy(async function loadPart() {
    const part = await import('@/examples/screens/search-screen-showcase')

    return { default: part.SearchScreenShowcase }
  }),
  actions: lazy(async function loadPart() {
    const part = await import('@/examples/buttons/morph-button-showcase')

    return { default: part.MorphButtonShowcase }
  }),
  forms: lazy(async function loadPart() {
    const part = await import('@/examples/choices/color-picker-showcase')

    return { default: part.ColorPickerShowcase }
  }),
  navigation: lazy(async function loadPart() {
    const part = await import('@/examples/navigation/tabs-showcase')

    return { default: part.TabsShowcase }
  }),
  overlays: lazy(async function loadPart() {
    const part = await import('@/examples/overlays/popover-showcase')

    return { default: part.PopoverShowcase }
  }),
  feedback: lazy(async function loadPart() {
    const part = await import('@/examples/feedback/wave-progress-showcase')

    return { default: part.WaveProgressShowcase }
  }),
  play: lazy(async function loadPart() {
    const part = await import('@/examples/play/scratch-card-showcase')

    return { default: part.ScratchCardShowcase }
  }),
  motion: lazy(async function loadPart() {
    const part = await import('@/examples/motion/departure-board-showcase')

    return { default: part.DepartureBoardShowcase }
  }),
  data: lazy(async function loadPart() {
    const part = await import('@/examples/charts/chart-showcase')

    return { default: part.ChartShowcase }
  }),
  layout: lazy(async function loadPart() {
    const part = await import('@/examples/layout/sortable-grid-showcase')

    return { default: part.SortableGridShowcase }
  }),
  chat: lazy(async function loadPart() {
    const part = await import('@/examples/chat/reaction-picker-showcase')

    return { default: part.ReactionPickerShowcase }
  }),
  'icons-and-media': lazy(async function loadPart() {
    const part = await import('@/examples/media/audio-player-showcase')

    return { default: part.AudioPlayerShowcase }
  }),
}

export function GroupStage() {
  const [groupId, setGroupId] = useState('actions')

  const openGroup = componentGroups.find(function isOpen({ id }) {
    return id == groupId
  })
  const Part = groupParts[groupId]

  return (
    <section className="rows-section" id="next-groups">
      <h2>{words.groups.title}</h2>
      <p className="next-line">{words.groups.line}</p>

      <div id="next-group-board">
        <div id="next-group-list">
          {componentGroups.map(function showGroup({ id, title, components }) {
            return (
              <button
                aria-pressed={id == groupId}
                key={id}
                onClick={function openThisGroup() {
                  setGroupId(id)
                }}
                type="button"
              >
                <span>{title}</span>
                <b>{components.length}</b>
              </button>
            )
          })}
        </div>

        <div id="next-group-part">
          <WhenInReach height={STAGE_HEIGHT} key={groupId}>
            {Part != null && <Part />}
          </WhenInReach>
        </div>
      </div>

      <div id="next-group-names">
        {openGroup?.components.map(function showName({ name, href }) {
          return (
            <HoverLink hoveredStyle={null} href={href} key={href} style={null}>
              <span>{name}</span>
            </HoverLink>
          )
        })}
      </div>
    </section>
  )
}
