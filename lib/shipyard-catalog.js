/**
 * Complete Elite Dangerous ship metadata and module display name formatting.
 * Maps internal EDDN / Frontier journal identifiers to proper in-game names.
 */

export const SHIP_CATALOG = {
  sidewinder: {
    name: 'Sidewinder',
    manufacturer: 'Faulcon DeLacy',
    pad: 'S',
    role: 'Multipurpose'
  },
  eagle: {
    name: 'Eagle Mk II',
    manufacturer: 'Core Dynamics',
    pad: 'S',
    role: 'Combat'
  },
  hauler: {
    name: 'Hauler',
    manufacturer: 'Zorgon Peterson',
    pad: 'S',
    role: 'Freighter'
  },
  adder: {
    name: 'Adder',
    manufacturer: 'Zorgon Peterson',
    pad: 'S',
    role: 'Multipurpose'
  },
  empire_eagle: {
    name: 'Imperial Eagle',
    manufacturer: 'Gutamaya',
    pad: 'S',
    role: 'Combat'
  },
  viper: {
    name: 'Viper Mk III',
    manufacturer: 'Faulcon DeLacy',
    pad: 'S',
    role: 'Combat'
  },
  viper_mkiv: {
    name: 'Viper Mk IV',
    manufacturer: 'Faulcon DeLacy',
    pad: 'S',
    role: 'Combat'
  },
  cobramkiii: {
    name: 'Cobra Mk III',
    manufacturer: 'Faulcon DeLacy',
    pad: 'S',
    role: 'Multipurpose'
  },
  cobramkiv: {
    name: 'Cobra Mk IV',
    manufacturer: 'Faulcon DeLacy',
    pad: 'S',
    role: 'Multipurpose'
  },
  cobramkv: {
    name: 'Cobra Mk V',
    manufacturer: 'Faulcon DeLacy',
    pad: 'S',
    role: 'Multipurpose'
  },
  diamondback: {
    name: 'Diamondback Scout',
    manufacturer: 'Lakon Spaceways',
    pad: 'S',
    role: 'Combat / Explorer'
  },
  diamondbackxl: {
    name: 'Diamondback Explorer',
    manufacturer: 'Lakon Spaceways',
    pad: 'S',
    role: 'Explorer'
  },
  empire_courier: {
    name: 'Imperial Courier',
    manufacturer: 'Gutamaya',
    pad: 'S',
    role: 'Multipurpose'
  },
  dolphin: {
    name: 'Dolphin',
    manufacturer: 'Saud Kruger',
    pad: 'S',
    role: 'Passenger'
  },
  vulture: {
    name: 'Vulture',
    manufacturer: 'Core Dynamics',
    pad: 'S',
    role: 'Combat'
  },
  asp_scout: {
    name: 'Asp Scout',
    manufacturer: 'Lakon Spaceways',
    pad: 'M',
    role: 'Combat / Explorer'
  },
  asp: {
    name: 'Asp Explorer',
    manufacturer: 'Lakon Spaceways',
    pad: 'M',
    role: 'Explorer'
  },
  type6: {
    name: 'Type-6 Transporter',
    manufacturer: 'Lakon Spaceways',
    pad: 'M',
    role: 'Freighter'
  },
  independant_trader: {
    name: 'Keelback',
    manufacturer: 'Lakon Spaceways',
    pad: 'M',
    role: 'Freighter / Combat'
  },
  type8: {
    name: 'Type-8 Transporter',
    manufacturer: 'Lakon Spaceways',
    pad: 'M',
    role: 'Freighter'
  },
  type_8: {
    name: 'Type-8 Transporter',
    manufacturer: 'Lakon Spaceways',
    pad: 'M',
    role: 'Freighter'
  },
  type11: {
    name: 'Type-11 Prospector',
    manufacturer: 'Lakon Spaceways',
    pad: 'M',
    role: 'Mining'
  },
  type_11: {
    name: 'Type-11 Prospector',
    manufacturer: 'Lakon Spaceways',
    pad: 'M',
    role: 'Mining'
  },
  federation_dropship: {
    name: 'Federal Dropship',
    manufacturer: 'Core Dynamics',
    pad: 'M',
    role: 'Multipurpose'
  },
  federation_dropship_mkii: {
    name: 'Federal Assault Ship',
    manufacturer: 'Core Dynamics',
    pad: 'M',
    role: 'Combat'
  },
  federation_gunship: {
    name: 'Federal Gunship',
    manufacturer: 'Core Dynamics',
    pad: 'M',
    role: 'Combat'
  },
  typex: {
    name: 'Alliance Chieftain',
    manufacturer: 'Lakon Spaceways',
    pad: 'M',
    role: 'Combat'
  },
  typex_2: {
    name: 'Alliance Crusader',
    manufacturer: 'Lakon Spaceways',
    pad: 'M',
    role: 'Combat'
  },
  typex_3: {
    name: 'Alliance Challenger',
    manufacturer: 'Lakon Spaceways',
    pad: 'M',
    role: 'Combat'
  },
  krait_light: {
    name: 'Krait Phantom',
    manufacturer: 'Faulcon DeLacy',
    pad: 'M',
    role: 'Explorer / Multipurpose'
  },
  krait_mkii: {
    name: 'Krait Mk II',
    manufacturer: 'Faulcon DeLacy',
    pad: 'M',
    role: 'Multipurpose'
  },
  mandalay: {
    name: 'Mandalay',
    manufacturer: 'Zorgon Peterson',
    pad: 'M',
    role: 'Explorer'
  },
  python: {
    name: 'Python',
    manufacturer: 'Faulcon DeLacy',
    pad: 'M',
    role: 'Multipurpose'
  },
  python_nx: {
    name: 'Python Mk II',
    manufacturer: 'Faulcon DeLacy',
    pad: 'M',
    role: 'Combat'
  },
  corsair: {
    name: 'Corsair',
    manufacturer: 'Gutamaya',
    pad: 'M',
    role: 'Multipurpose'
  },
  ferdelance: {
    name: 'Fer-de-Lance',
    manufacturer: 'Zorgon Peterson',
    pad: 'M',
    role: 'Combat'
  },
  mamba: {
    name: 'Mamba',
    manufacturer: 'Zorgon Peterson',
    pad: 'M',
    role: 'Combat'
  },
  kestrel: {
    name: 'Kestrel Mk II',
    manufacturer: 'Core Dynamics',
    pad: 'M',
    role: 'Combat'
  },
  type7: {
    name: 'Type-7 Transporter',
    manufacturer: 'Lakon Spaceways',
    pad: 'L',
    role: 'Freighter'
  },
  empire_trader: {
    name: 'Imperial Clipper',
    manufacturer: 'Gutamaya',
    pad: 'L',
    role: 'Multipurpose'
  },
  orca: {
    name: 'Orca',
    manufacturer: 'Saud Kruger',
    pad: 'L',
    role: 'Passenger'
  },
  belugaliner: {
    name: 'Beluga Liner',
    manufacturer: 'Saud Kruger',
    pad: 'L',
    role: 'Passenger'
  },
  type9: {
    name: 'Type-9 Heavy',
    manufacturer: 'Lakon Spaceways',
    pad: 'L',
    role: 'Freighter'
  },
  type9_military: {
    name: 'Type-10 Defender',
    manufacturer: 'Lakon Spaceways',
    pad: 'L',
    role: 'Combat / Freighter'
  },
  anaconda: {
    name: 'Anaconda',
    manufacturer: 'Faulcon DeLacy',
    pad: 'L',
    role: 'Multipurpose'
  },
  anacondamkii: {
    name: 'Anaconda Mk II',
    manufacturer: 'Faulcon DeLacy',
    pad: 'L',
    role: 'Multipurpose'
  },
  federation_corvette: {
    name: 'Federal Corvette',
    manufacturer: 'Core Dynamics',
    pad: 'L',
    role: 'Combat'
  },
  cutter: {
    name: 'Imperial Cutter',
    manufacturer: 'Gutamaya',
    pad: 'L',
    role: 'Multipurpose'
  },
  panthermkii: {
    name: 'Panther Clipper Mk II',
    manufacturer: 'Zorgon Peterson',
    pad: 'L',
    role: 'Freighter'
  },
  panther_mkii: {
    name: 'Panther Clipper Mk II',
    manufacturer: 'Zorgon Peterson',
    pad: 'L',
    role: 'Freighter'
  },
  caspian: {
    name: 'Caspian Explorer',
    manufacturer: 'Zorgon Peterson',
    pad: 'L',
    role: 'Explorer'
  }
}

export const POPULAR_SHIPS = [
  'anaconda',
  'python_nx',
  'mandalay',
  'krait_mkii',
  'type8',
  'cutter',
  'federation_corvette',
  'panthermkii'
]

export function getShipMeta(raw) {
  if (!raw) {
    return null
  }
  const key = String(raw).trim().toLowerCase()
  return SHIP_CATALOG[key] || null
}

export function formatShipName(raw) {
  if (!raw) {
    return ''
  }
  const key = String(raw).trim().toLowerCase()
  if (SHIP_CATALOG[key]) {
    return SHIP_CATALOG[key].name
  }
  return key
    .replace(/_/g, ' ')
    .replace(/\bmk(\w+)\b/gi, (_, r) => `Mk ${r.toUpperCase()}`)
    .replace(/\b\w/g, c => c.toUpperCase())
}

const MODULE_CLASS_LETTERS = { 1: 'E', 2: 'D', 3: 'C', 4: 'B', 5: 'A' }

const MOUNT_LABELS = {
  fixed: 'Fixed',
  gimbal: 'Gimballed',
  turret: 'Turreted',
  tiny: 'Utility'
}

export function formatModuleName(raw) {
  if (!raw) {
    return ''
  }
  const key = String(raw).trim().toLowerCase()
  const sizeMatch = key.match(/size(\d+)/)
  const classMatch = key.match(/class(\d+)/)
  const mountMatch = key.match(/_(fixed|gimbal|turret|tiny)(?:_|$)/)

  const prefix = sizeMatch
    ? `${sizeMatch[1]}${classMatch ? MODULE_CLASS_LETTERS[Number(classMatch[1])] || classMatch[1] : ''} `
    : ''
  const mountSuffix =
    mountMatch && MOUNT_LABELS[mountMatch[1]]
      ? ` (${MOUNT_LABELS[mountMatch[1]]})`
      : ''

  const body = key
    .replace(/^(int|hpt)_/, '')
    .replace(/_size\d+/g, '')
    .replace(/_class\d+/g, '')
    .replace(/_(fixed|gimbal|turret|tiny)(?=_|$)/g, '')
    .replace(/hyperdrive_overcharge/g, 'Frame Shift Drive (SCO)')
    .replace(/hyperdrive/g, 'Frame Shift Drive')
    .replace(/powerplant/g, 'Power Plant')
    .replace(/powerdistributor/g, 'Power Distributor')
    .replace(/shieldgenerator_strong/g, 'Prismatic Shield Generator')
    .replace(/shieldgenerator_fast/g, 'Bi-Weave Shield Generator')
    .replace(/shieldgenerator/g, 'Shield Generator')
    .replace(/shieldcellbank/g, 'Shield Cell Bank')
    .replace(/shieldbooster/g, 'Shield Booster')
    .replace(/dronecontrol_collection/g, 'Collector Limpet Controller')
    .replace(/dronecontrol_prospector/g, 'Prospector Limpet Controller')
    .replace(/dronecontrol_fueltransfer/g, 'Fuel Transfer Limpet Controller')
    .replace(/dronecontrol_repair/g, 'Repair Limpet Controller')
    .replace(/dronecontrol_unkvesselresearch/g, 'Research Limpet Controller')
    .replace(/dronecontrol_resourcesiphon/g, 'Hatch Breaker Limpet Controller')
    .replace(/dronecontrol/g, 'Limpet Controller')
    .replace(/multidronecontrol_mining/g, 'Mining Multi-Limpet Controller')
    .replace(
      /multidronecontrol_operations/g,
      'Operations Multi-Limpet Controller'
    )
    .replace(/multidronecontrol_rescue/g, 'Rescue Multi-Limpet Controller')
    .replace(
      /multidronecontrol_universal/g,
      'Universal Multi-Limpet Controller'
    )
    .replace(/multidronecontrol_xeno/g, 'Xeno Multi-Limpet Controller')
    .replace(/cargorack/g, 'Cargo Rack')
    .replace(/fuelscoop/g, 'Fuel Scoop')
    .replace(/fueltank/g, 'Fuel Tank')
    .replace(/hullreinforcement/g, 'Hull Reinforcement Package')
    .replace(/modulereinforcement/g, 'Module Reinforcement Package')
    .replace(/detailedsurfacescanner/g, 'Detailed Surface Scanner')
    .replace(/buggybay/g, 'Planetary Vehicle Hangar')
    .replace(/fighterbay/g, 'Fighter Hangar')
    .replace(/dockingcomputer_advanced/g, 'Advanced Docking Computer')
    .replace(/dockingcomputer_standard/g, 'Standard Docking Computer')
    .replace(/supercruiseassist/g, 'Supercruise Assist')
    .replace(/lifesupport/g, 'Life Support')
    .replace(/sensors/g, 'Sensors')
    .replace(/engine/g, 'Thrusters')
    .replace(/refinery/g, 'Refinery')
    .replace(/repairer/g, 'Auto Field-Maintenance Unit')
    .replace(/multicannon/g, 'Multi-Cannon')
    .replace(/pulselaser/g, 'Pulse Laser')
    .replace(/burstlaser/g, 'Burst Laser')
    .replace(/beamlaser/g, 'Beam Laser')
    .replace(/railgun/g, 'Railgun')
    .replace(/plasmaaccelerator/g, 'Plasma Accelerator')
    .replace(/mininglaser/g, 'Mining Laser')
    .replace(/heatsinklauncher/g, 'Heat Sink Launcher')
    .replace(/chafflauncher/g, 'Chaff Launcher')
    .replace(/pointdefence/g, 'Point Defence')
    .replace(/killwarrantscanner/g, 'Kill Warrant Scanner')
    .replace(/fswakescanner/g, 'Frame Shift Wake Scanner')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, c => c.toUpperCase())
    .replace(/\(Sco\)/g, '(SCO)')

  return `${prefix}${body}${mountSuffix}`.trim()
}

export function formatCatalogLabel(raw, mode = 'ship') {
  return mode === 'ship' ? formatShipName(raw) : formatModuleName(raw)
}

export function resolveShipOrModuleQuery(input, catalog, mode = 'ship') {
  const trimmed = String(input || '').trim()
  if (!trimmed) {
    return ''
  }
  const lower = trimmed.toLowerCase()

  // Exact internal key match in catalog
  const exactKey = catalog.find(item => {
    const key = (mode === 'ship' ? item.shipName : item.moduleName) || ''
    return key.toLowerCase() === lower
  })
  if (exactKey) {
    return mode === 'ship' ? exactKey.shipName : exactKey.moduleName
  }

  // Exact display label match in catalog
  const exactLabel = catalog.find(item => {
    const key = (mode === 'ship' ? item.shipName : item.moduleName) || ''
    return formatCatalogLabel(key, mode).toLowerCase() === lower
  })
  if (exactLabel) {
    return mode === 'ship' ? exactLabel.shipName : exactLabel.moduleName
  }

  // Exact display name match in static SHIP_CATALOG
  if (mode === 'ship') {
    for (const [key, meta] of Object.entries(SHIP_CATALOG)) {
      if (meta.name.toLowerCase() === lower || key === lower) {
        return key
      }
    }
  }

  return lower
}
