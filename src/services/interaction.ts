import { usePreferences, type PreferenceStore } from './appearance'

export const interactionKey = 'linguaScopeInteraction'
export interface Interaction {
  version: 1
  enabled: boolean
  pause: boolean
}

export function validateInteraction(raw?: unknown): Interaction {
  const value = raw && typeof raw === 'object' && !Array.isArray(raw) && 'version' in raw && raw.version === 1 ? raw : {}
  return {
    version: 1,
    enabled: !('enabled' in value && value.enabled === false),
    pause: !('pause' in value && value.pause === false),
  }
}

export function useInteraction(store?: PreferenceStore<Interaction>) {
  return usePreferences(store, validateInteraction)
}
