import './assistant.css'

import { type ComponentType, useEffect, useRef, useState } from 'react'
import { Icon } from 'touchmade/icon'

import { ComponentSearch } from '@/docs/shell/component-search'
import { waitUntilIdle } from '@/docs/window/wait-until-idle'

import type { AssistantWindowProps } from './assistant-window'
import { assistant } from './service'
import { words } from './words'

type OpenPart = 'nothing' | 'chat' | 'search'

// Only a button. The chat is a script of its own, for whoever opens it.
export function AssistantInCorner() {
  const isOn = useIsAssistantOn()
  const button = useRef<HTMLButtonElement>(null)
  const [openPart, setOpenPart] = useState<OpenPart>('nothing')
  const [LoadedWindow, setLoadedWindow] =
    useState<ComponentType<AssistantWindowProps> | null>(null)

  if (isOn == false) {
    return null
  }

  async function handleOpen() {
    try {
      const { AssistantWindow } = await import('./assistant-window')

      setLoadedWindow(function keepWindow() {
        return AssistantWindow
      })
      setOpenPart('chat')
    } catch (error) {
      // Without a connection the search still works.
      console.error({ error })
      setOpenPart('search')
    }
  }

  function handleClose() {
    setOpenPart('nothing')
    button.current?.focus({ preventScroll: true })
  }

  function handleSearch() {
    setOpenPart('search')
  }

  return (
    <>
      <button
        aria-haspopup="dialog"
        className="assistant-button"
        data-open={openPart == 'chat'}
        ref={button}
        type="button"
        onClick={handleOpen}
      >
        <Icon color="currentColor" height={20} name="chat" width={20} />
        <span>{words.open}</span>
      </button>

      {LoadedWindow != null && (
        <LoadedWindow
          isOpen={openPart == 'chat'}
          onClose={handleClose}
          onSearch={handleSearch}
        />
      )}

      {openPart == 'search' && <ComponentSearch onClose={handleClose} />}
    </>
  )
}

function useIsAssistantOn() {
  const [isOn, setIsOn] = useState(false)

  useEffect(function askAfterFirstDrawing() {
    return waitUntilIdle(async function askOurServer() {
      setIsOn(await assistant.isOn())
    })
  }, [])

  return isOn
}
