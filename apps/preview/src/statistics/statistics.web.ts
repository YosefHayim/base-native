import type {
  CaptureResult,
  PostHog,
  PostHogConfig,
} from 'posthog-js/dist/module.slim.no-external'

import type { PurposeId } from '@/consent/purposes'

import { readProjectKey } from './project-key'
import {
  type ActionDetails,
  cleanDetails,
  type EventDetails,
  isEventAllowed,
} from './rules'
import { AMERICAN_SERVER } from './settings'
import type { Statistics } from './statistics'
import { visitorNumber } from './visitor-number'

interface Permission {
  acceptedIds: readonly PurposeId[]
  endsAt: number
  // Stops what is still on its way when somebody changes the answer.
  sending: AbortController
}

interface CleanEvent {
  name: string
  happenedAt: Date
  details: EventDetails
}

// Every answer makes a new one, so an event knows whether its own still counts.
let permission = createPermission([], 0)
let service: Promise<PostHog> | null = null

// The only place that knows PostHog. Its code is loaded after a yes and never
// before, so without one nothing is requested, stored or sent.
export const statistics: Statistics = {
  allow(acceptedIds, endsAt) {
    permission.sending.abort()
    permission = createPermission(acceptedIds, endsAt)

    if (acceptedIds.length == 0) {
      visitorNumber.forget()
      void forgetVisit()

      return
    }

    visitorNumber.readOrMake()
  },

  countPage(pathname, campaignWords) {
    void count('$pageview', {
      ...Object.fromEntries(campaignWords),
      $current_url: `${window.location.origin}${pathname}`,
      $pathname: pathname,
    })
  },

  count(action, details = {}) {
    void count(action, details)
  },
}

function createPermission(
  acceptedIds: readonly PurposeId[],
  endsAt: number,
): Permission {
  return { acceptedIds, endsAt, sending: new AbortController() }
}

// An OK can end while a page stays open for months.
function isAllowedNow(eventName: string): boolean {
  const { acceptedIds, endsAt } = permission

  return Date.now() < endsAt && isEventAllowed(eventName, acceptedIds)
}

async function count(eventName: string, details: ActionDetails) {
  if (isAllowedNow(eventName) == false) {
    return
  }

  // Waiting for the service must not move the moment it happened.
  const timestamp = new Date()
  const permissionOfEvent = permission

  await waitForLoadedPage()

  if (permission != permissionOfEvent) {
    return
  }

  const posthog = await startService()

  if (permission != permissionOfEvent) {
    return
  }

  posthog?.capture(eventName, details, { timestamp })
}

// The website works the same when the service is blocked or down.
async function startService(): Promise<PostHog | null> {
  try {
    service = service ?? loadService()

    return await service
  } catch (error) {
    service = null
    console.warn('The visit is not counted.', error)

    return null
  }
}

async function loadService(): Promise<PostHog> {
  const { posthog } = await import('posthog-js/dist/module.slim.no-external')

  posthog.init(readProjectKey(), settings)

  return posthog
}

// A later OK starts a new visit, which nobody can connect with the one before.
async function forgetVisit() {
  try {
    const posthog = await service

    posthog?.reset(true)
  } catch (error) {
    console.warn('The statistics had not started.', error)
  }
}

function waitForLoadedPage(): Promise<void> {
  return new Promise(function waitUntilLoaded(finish) {
    if (document.readyState == 'complete') {
      finish()

      return
    }

    window.addEventListener(
      'load',
      function pageHasLoaded() {
        finish()
      },
      { once: true },
    )
  })
}

// PostHog only collects the details of an event here, such as the browser. All
// that it could count or load by itself is off, and it never sends anything.
const settings: Partial<PostHogConfig> = {
  api_host: AMERICAN_SERVER,
  before_send: takeOverSending,
  autocapture: false,
  capture_pageview: false,
  capture_pageleave: false,
  capture_dead_clicks: false,
  capture_exceptions: false,
  capture_heatmaps: false,
  capture_performance: false,
  rageclick: false,
  disable_session_recording: true,
  disable_surveys: true,
  disable_external_dependency_loading: true,
  advanced_disable_flags: true,
  person_profiles: 'never',
  // PostHog notes the whole address somebody came with and from, also with typed
  // words in it. In memory that note never reaches a cookie or the storage.
  persistence: 'memory',
}

// PostHog sends a failed event again for up to an hour, even after a no, and has
// no switch for that. So it gets nothing back to send: an empty answer means
// that the event is dropped.
function takeOverSending(event: CaptureResult | null): null {
  if (event != null && isAllowedNow(event.event)) {
    void sendOnce({
      name: event.event,
      happenedAt: event.timestamp ?? new Date(),
      details: cleanDetails(event.properties, permission.acceptedIds),
    })
  }

  return null
}

// A failed event is lost, and that is fine: counts may miss a visit.
async function sendOnce({ name, happenedAt, details }: CleanEvent) {
  try {
    await fetch(`${AMERICAN_SERVER}/i/v0/e/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: readProjectKey(),
        event: name,
        distinct_id: visitorNumber.readOrMake(),
        timestamp: happenedAt.toISOString(),
        properties: details,
      }),
      // Whoever copies a command often leaves the page right after it.
      keepalive: true,
      signal: permission.sending.signal,
    })
  } catch (error) {
    console.warn('The visit is not counted.', error)
  }
}
