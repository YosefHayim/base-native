import { useState } from 'react'

export type SignOutStep = 'leaving' | 'left'

// Without an id it means every other device.
export interface SignOutTarget {
  deviceId: string | null
}

interface DeviceSignOutSettings {
  // Everything in the list now.
  deviceIds: readonly string[]
  // The ones that are not this device.
  otherIds: readonly string[]
  onSignOut: ((deviceId: string) => Promise<void> | void) | undefined
  onSignOutOthers: (() => Promise<void> | void) | undefined
  onDone: (target: SignOutTarget) => void
  onFail: (target: SignOutTarget) => void
}

export function useDeviceSignOut({
  deviceIds,
  otherIds,
  onSignOut,
  onSignOutOthers,
  onDone,
  onFail,
}: DeviceSignOutSettings) {
  const [steps, setSteps] = useState<Record<string, SignOutStep>>({})
  const [asked, setAsked] = useState<SignOutTarget | null>(null)
  // Two can fail at the same moment, and each one says so.
  const [failedIds, setFailedIds] = useState<readonly string[]>([])
  const [haveOthersFailed, setHaveOthersFailed] = useState(false)
  const [isLeavingAll, setIsLeavingAll] = useState(false)

  const forgottenIds = Object.keys(steps).filter(function isGone(deviceId) {
    return deviceIds.includes(deviceId) == false
  })

  // The app took it out of the list. If it ever comes back, it is signed in.
  if (forgottenIds.length > 0) {
    changeSteps(forgottenIds, null)
  }

  const remainingIds = otherIds.filter(function isStillSignedIn(deviceId) {
    return steps[deviceId] != 'left'
  })

  function changeSteps(ids: readonly string[], step: SignOutStep | null) {
    setSteps(function writeSteps(stepsBefore) {
      const nextSteps = { ...stepsBefore }

      for (const deviceId of ids) {
        delete nextSteps[deviceId]

        if (step != null) {
          nextSteps[deviceId] = step
        }
      }

      return nextSteps
    })
  }

  function forgetFailure({ deviceId }: SignOutTarget) {
    setHaveOthersFailed(false)

    if (deviceId == null) {
      setFailedIds([])
      return
    }

    setFailedIds(function dropDevice(idsBefore) {
      return idsBefore.filter(function isAnotherOne(failedId) {
        return failedId != deviceId
      })
    })
  }

  function rememberFailure({ deviceId }: SignOutTarget) {
    if (deviceId == null) {
      setHaveOthersFailed(true)
      return
    }

    setFailedIds(function addDevice(idsBefore) {
      return [...idsBefore, deviceId]
    })
  }

  async function run(
    target: SignOutTarget,
    leavingIds: readonly string[],
    callServer: () => Promise<void> | void,
  ) {
    setAsked(null)
    forgetFailure(target)
    changeSteps(leavingIds, 'leaving')

    try {
      await callServer()
    } catch {
      changeSteps(leavingIds, null)
      rememberFailure(target)
      onFail(target)
      return
    }

    changeSteps(leavingIds, 'left')
    onDone(target)
  }

  function signOut(deviceId: string) {
    run({ deviceId }, [deviceId], function signOutOne() {
      return onSignOut?.(deviceId)
    })
  }

  async function signOutOthers() {
    setIsLeavingAll(true)
    await run({ deviceId: null }, remainingIds, function signOutAll() {
      return onSignOutOthers?.()
    })
    setIsLeavingAll(false)
  }

  function ask(target: SignOutTarget) {
    forgetFailure(target)
    setAsked(target)
  }

  function takeBack() {
    setAsked(null)
  }

  return {
    steps,
    asked,
    failedIds,
    haveOthersFailed,
    isLeavingAll,
    remainingCount: remainingIds.length,
    ask,
    takeBack,
    signOut,
    signOutOthers,
  }
}
