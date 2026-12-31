import { AUTH_BASE_URL } from 'lib/consts'

export const THEME_PRESETS = [
  {
    id: 'amber',
    name: 'Classic Amber',
    swatch: 'hsl(22, 80%, 50%)',
    hue: 22,
    saturation: 80,
    contrast: 1.15,
    highlightHueShift: 10
  },
  {
    id: 'cyan',
    name: 'Imperial Cyan',
    swatch: 'hsl(190, 82%, 48%)',
    hue: 190,
    saturation: 82,
    contrast: 1.12,
    highlightHueShift: 15
  },
  {
    id: 'blue',
    name: 'Federation Blue',
    swatch: 'hsl(214, 80%, 54%)',
    hue: 214,
    saturation: 80,
    contrast: 1.15,
    highlightHueShift: 12
  },
  {
    id: 'emerald',
    name: 'Alliance Emerald',
    swatch: 'hsl(145, 70%, 44%)',
    hue: 145,
    saturation: 70,
    contrast: 1.12,
    highlightHueShift: 15
  },
  {
    id: 'crimson',
    name: 'Crimson Tactical',
    swatch: 'hsl(355, 78%, 50%)',
    hue: 355,
    saturation: 78,
    contrast: 1.15,
    highlightHueShift: 18
  }
]

export const DEFAULT_PREFERENCES = {
  defaultSystem: 'Sol',
  preferredPadSize: 3,
  includeFleetCarriers: false,
  soundEffects: true,
  theme: {
    preset: 'amber',
    hue: 22,
    saturation: 80,
    contrast: 1.15,
    highlightHueShift: 10
  }
}

export function applyThemeToDocument(theme) {
  if (typeof document === 'undefined' || !theme) {
    return
  }
  const root = document.documentElement
  if (theme.hue !== undefined) {
    root.style.setProperty('--color-primary-hue', String(theme.hue))
  }
  if (theme.saturation !== undefined) {
    root.style.setProperty('--color-primary-saturation', `${theme.saturation}%`)
  }
  if (theme.contrast !== undefined) {
    root.style.setProperty('--contrast', String(theme.contrast))
  }
  if (theme.highlightHueShift !== undefined) {
    root.style.setProperty(
      '--highlight-hue-shift',
      String(theme.highlightHueShift)
    )
  }
}

export function loadLocalPreferences() {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_PREFERENCES, theme: { ...DEFAULT_PREFERENCES.theme } }
  }
  try {
    const raw = window.localStorage.getItem('eddata-preferences')
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        ...DEFAULT_PREFERENCES,
        ...parsed,
        theme: {
          ...DEFAULT_PREFERENCES.theme,
          ...(parsed.theme || {})
        }
      }
    }
    const legacyTheme = window.localStorage.getItem('theme-settings')
    if (legacyTheme) {
      const t = JSON.parse(legacyTheme)
      return {
        ...DEFAULT_PREFERENCES,
        theme: {
          preset: 'custom',
          hue: Number(t.hue ?? DEFAULT_PREFERENCES.theme.hue),
          saturation: Number(
            t.saturation ?? DEFAULT_PREFERENCES.theme.saturation
          ),
          contrast: Number(t.contrast ?? DEFAULT_PREFERENCES.theme.contrast),
          highlightHueShift: Number(
            t.highlightHueShift ?? DEFAULT_PREFERENCES.theme.highlightHueShift
          )
        }
      }
    }
  } catch {
    // Ignore corrupt localStorage
  }
  return { ...DEFAULT_PREFERENCES, theme: { ...DEFAULT_PREFERENCES.theme } }
}

export function saveLocalPreferences(prefs) {
  if (typeof window === 'undefined') {
    return
  }
  try {
    window.localStorage.setItem('eddata-preferences', JSON.stringify(prefs))
    if (prefs?.theme) {
      window.localStorage.setItem(
        'theme-settings',
        JSON.stringify({
          hue: prefs.theme.hue,
          saturation: prefs.theme.saturation,
          contrast: prefs.theme.contrast,
          highlightHueShift: prefs.theme.highlightHueShift,
          timestamp: Date.now()
        })
      )
    }
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchAccountPreferences() {
  try {
    const res = await fetch(`${AUTH_BASE_URL}/auth/preferences`, {
      credentials: 'include'
    })
    if (!res.ok) {
      return null
    }
    const json = await res.json()
    if (json?.preferences) {
      saveLocalPreferences(json.preferences)
      applyThemeToDocument(json.preferences.theme)
      return json
    }
  } catch {
    // Offline or not signed in
  }
  return null
}

export async function saveAccountPreferences(prefs) {
  saveLocalPreferences(prefs)
  applyThemeToDocument(prefs.theme)
  const res = await fetch(`${AUTH_BASE_URL}/auth/preferences`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ preferences: prefs })
  })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`)
  }
  return await res.json()
}
