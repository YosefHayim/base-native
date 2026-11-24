export function isTriggerSelected(
  selectedTab: string,
  triggerTab: string,
): boolean {
  const isSameTab = selectedTab == triggerTab

  return isSameTab
}
