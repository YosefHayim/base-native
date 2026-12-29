export interface PrivacyPurpose {
  id: string
  // In plain words, such as "See which pages help".
  title: string
  line: string
  // Always on, because the app can't work without it. Say why.
  necessaryBecause?: string | undefined
  // Exactly what is kept, such as "Pages you open".
  keeps?: readonly string[] | undefined
  // Such as "13 months".
  keptFor?: string | undefined
  // Other companies that get it, by name.
  sharedWith?: readonly string[] | undefined
}

export function isNecessary({ necessaryBecause }: PrivacyPurpose) {
  return necessaryBecause != null
}

export function listOptionalPurposes(purposes: readonly PrivacyPurpose[]) {
  return purposes.filter(function isOptional(purpose) {
    return isNecessary(purpose) == false
  })
}

// Only what is offered here counts. A purpose that is gone, or that became
// necessary, is no yes any more.
export function keepOfferedIds(
  purposes: readonly PrivacyPurpose[],
  acceptedIds: readonly string[],
) {
  return listOptionalPurposes(purposes)
    .filter(function isAccepted({ id }) {
      return acceptedIds.includes(id)
    })
    .map(function readId({ id }) {
      return id
    })
}

export function switchPurpose(
  acceptedIds: readonly string[],
  purposeId: string,
) {
  if (acceptedIds.includes(purposeId) == false) {
    return [...acceptedIds, purposeId]
  }

  return acceptedIds.filter(function isAnother(id) {
    return id != purposeId
  })
}

export function hasSameIds(
  firstIds: readonly string[],
  secondIds: readonly string[],
) {
  const isEveryIdInBoth = firstIds.every(function isInSecond(id) {
    return secondIds.includes(id)
  })

  return firstIds.length == secondIds.length && isEveryIdInBoth
}

// Who gets something with these choices, each company once.
export function listReceivers(
  purposes: readonly PrivacyPurpose[],
  acceptedIds: readonly string[],
) {
  const activePurposes = purposes.filter(function isActive(purpose) {
    return isNecessary(purpose) || acceptedIds.includes(purpose.id)
  })

  const receivers = activePurposes.flatMap(function readReceivers(purpose) {
    return purpose.sharedWith ?? []
  })

  return [...new Set(receivers)]
}
