export type KitRole = 'number' | 'choice' | 'typing' | 'content' | 'action'
export type KitTopic = 'money' | 'health' | 'shop' | 'chat' | 'plans'

export interface KitListScreen {
  // The name of the component, such as cart-screen.
  name: string
  title: string
}

export interface KitListComponent extends KitListScreen {
  role: KitRole
  // Where it fits, so a mix from Random belongs together.
  topics: readonly KitTopic[]
}

export const kitRoles: readonly KitRole[]
export const kitTopics: readonly KitTopic[]
export const kitComponents: readonly KitListComponent[]
export const kitScreens: readonly KitListScreen[]
