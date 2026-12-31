// The cards of the pictures. Each is made of components from ui.ts.
import {
  type BadgeKind,
  box,
  COLORS,
  type DrawingText,
  drawAvatar,
  drawAvatarGroup,
  drawBadge,
  drawButton,
  drawCard,
  drawCheckbox,
  drawChevron,
  drawFieldFrame,
  drawHeading,
  drawRadio,
  drawSlider,
  drawSwitch,
} from './ui.ts'

export const INVITE = {
  width: 400,
  height: 408,
  name: 'Priya Raman',
  field: { x: 24, y: 108, width: 352 },
  select: { x: 24, y: 186, width: 352 },
  checkboxes: { x: 24, first: 250, second: 282 },
  button: { x: 24, y: 340, width: 352 },
}

export function drawInvite(text: DrawingText, { brand }: { brand: string }) {
  const { field, select, checkboxes, button } = INVITE
  const labels =
    text.write('Name', {
      x: 24,
      y: 98,
      size: 13,
      weight: 'bold',
    }) + text.write('Role', { x: 24, y: 176, size: 13, weight: 'bold' })
  const checks = [
    { label: 'Send a welcome email', y: checkboxes.first, isChecked: true },
    { label: 'Give access to billing', y: checkboxes.second, isChecked: false },
  ].map(function drawChoice({ label, y, isChecked }) {
    const tick = drawCheckbox({ x: checkboxes.x, y, brand, isChecked })
    const words = text.write(label, { x: 56, y: y + 15, size: 14 })

    return tick + words
  })

  return (
    drawCard(INVITE) +
    drawHeading(text, {
      title: 'Invite a teammate',
      line: 'They will get a link to join Northwind',
    }) +
    labels +
    drawFieldFrame(field) +
    drawFieldFrame(select) +
    drawChevron({ x: 354, y: 208 }) +
    checks.join('') +
    drawButton(text, { ...button, label: 'Send invite', brand })
  )
}

export const PREFERENCES = { width: 320, height: 332 }

export function drawPreferences(
  text: DrawingText,
  { brand }: { brand: string },
) {
  const switches = [
    { label: 'Email updates', y: 80, isOn: true },
    { label: 'Weekly report', y: 118, isOn: false },
  ].map(function drawRow({ label, y, isOn }) {
    const words = text.write(label, { x: 24, y: y + 18, size: 14 })

    return words + drawSwitch({ x: 252, y, brand, isOn })
  })
  const plans = [
    { label: 'Monthly', x: 24, isChosen: false },
    { label: 'Yearly', x: 150, isChosen: true },
  ].map(function drawPlan({ label, x, isChosen }) {
    const dot = drawRadio({ x, y: 196, brand, isChosen })

    return dot + text.write(label, { x: x + 30, y: 211, size: 14 })
  })

  return (
    drawCard(PREFERENCES) +
    drawHeading(text, { title: 'Preferences', line: 'For your whole team' }) +
    switches.join('') +
    `<path d="M24 170H296" stroke="${COLORS.edge}"/>` +
    plans.join('') +
    text.write('Seats', { x: 24, y: 260, size: 14 }) +
    text.write('24', {
      x: 296,
      y: 260,
      size: 14,
      weight: 'bold',
      align: 'end',
    }) +
    drawSlider({ x: 24, y: 292, width: 272, brand, share: 0.6 })
  )
}

export const TEAM = { width: 320, height: 312 }

interface TeamMember {
  initials: string
  name: string
  role: string
  status: string
  kind: BadgeKind
}

export function drawTeam(text: DrawingText, { brand }: { brand: string }) {
  const members: TeamMember[] = [
    {
      initials: 'ML',
      name: 'Maya Levin',
      role: 'Admin',
      status: 'Active',
      kind: 'primary',
    },
    {
      initials: 'JO',
      name: 'Jonas Oren',
      role: 'Developer',
      status: 'Active',
      kind: 'primary',
    },
    {
      initials: 'TL',
      name: 'Tom Levy',
      role: 'Billing',
      status: 'Away',
      kind: 'secondary',
    },
    {
      initials: 'NK',
      name: 'Noa Klein',
      role: 'Designer',
      status: 'Invited',
      kind: 'outline',
    },
  ]
  const rows = members.map(function drawMember(member, position) {
    const { initials, name, role, status, kind } = member
    const y = 134 + position * 42

    return (
      `<path d="M24 ${y}H296" stroke="${COLORS.edge}"/>` +
      drawAvatar(text, { x: 38, y: y + 21, initials, radius: 14 }) +
      text.write(name, { x: 62, y: y + 19, size: 13, weight: 'bold' }) +
      text.write(role, { x: 62, y: y + 35, size: 12, tone: 'soft' }) +
      drawBadge(text, { right: 296, y: y + 9, label: status, kind, brand })
    )
  })

  return (
    drawCard(TEAM) +
    drawHeading(text, { title: 'Team', line: '12 members, 1 invite pending' }) +
    drawAvatarGroup(text, { x: 24, y: 100 }) +
    box({
      x: 196,
      y: 83,
      width: 100,
      height: 34,
      attributes: `fill="${COLORS.muted}"`,
    }) +
    text.write('Manage', {
      x: 246,
      y: 105,
      size: 13,
      weight: 'bold',
      align: 'middle',
    }) +
    rows.join('')
  )
}
