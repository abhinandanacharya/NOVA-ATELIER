export const CATEGORIES = [
  {
    id: 'all',
    slug: 'all',
    name: 'All Products',
    description: 'Curated precision objects for sound, workspace, and daily carry.',
    accent: '#7c6cff'
  },
  {
    id: 'audio',
    slug: 'audio',
    name: 'Audio & Sound',
    description: 'Studio-grade wireless headphones, DACs, and acoustic speakers.',
    accent: '#3ee6d8'
  },
  {
    id: 'wearables',
    slug: 'wearables',
    name: 'Wearables',
    description: 'Minimalist timepieces, health rings, and smart titanium bands.',
    accent: '#ffb648'
  },
  {
    id: 'workspace',
    slug: 'workspace',
    name: 'Desk & Workspace',
    description: 'CNC-machined keyboards, monitor bars, and modular desk mats.',
    accent: '#3ee68b'
  },
  {
    id: 'home',
    slug: 'home',
    name: 'Minimalist Home',
    description: 'Ambient lighting, ceramic diffusers, and architectural objects.',
    accent: '#ff5c72'
  }
];

export const PRODUCTS = [
  {
    id: 'nova-studio-anc',
    name: 'Nova Studio ANC Headphones',
    category: 'audio',
    categoryLabel: 'Audio & Sound',
    price: 349,
    originalPrice: 419,
    discount: 17,
    rating: 4.9,
    reviewCount: 184,
    stock: 14,
    featured: true,
    badge: 'Bestseller',
    shortDesc: 'Planar magnetic wireless headphones with adaptive hybrid noise cancellation and 48h battery.',
    description:
      'Engineered with custom 45mm planar drivers and milled aluminum yokes, the Nova Studio ANC delivers reference-grade clarity with zero listening fatigue. Features multipoint Bluetooth 5.4, lossless USB-C audio, and memory-foam lambskin cushions.',
    colors: ['Obsidian Black', 'Titanium Silver', 'Midnight Sand'],
    colorHex: ['#181920', '#c4c9d4', '#c9b79c'],
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    specs: {
      Driver: '45mm Planar Magnetic',
      Battery: '48 Hours (ANC On)',
      Connectivity: 'Bluetooth 5.4 + USB-C Lossless',
      Weight: '265g'
    }
  },
  {
    id: 'pulse-acoustic-dock',
    name: 'Pulse Acoustic 360 Speaker',
    category: 'audio',
    categoryLabel: 'Audio & Sound',
    price: 229,
    originalPrice: 229,
    discount: 0,
    rating: 4.8,
    reviewCount: 92,
    stock: 4,
    featured: true,
    badge: 'Low Stock',
    shortDesc: 'Omnidirectional Wi-Fi & AirPlay 2 speaker wrapped in acoustic wool fabric.',
    description:
      'Room-filling 360-degree soundstage powered by dual opposing woofers and a silk-dome tweeter. Automatically calibrates to your room acoustics in seconds.',
    colors: ['Slate Grey', 'Warm Chalk'],
    colorHex: ['#4b5162', '#ebe8e1'],
    image: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80',
    specs: {
      Output: '80W Class-D Bi-Amp',
      Streaming: 'AirPlay 2, Spotify Connect, BT 5.3',
      Enclosure: 'Anodized Aluminum + Kvadrat Wool',
      Dimensions: '165 × 165 × 210 mm'
    }
  },
  {
    id: 'chrono-titanium-watch',
    name: 'Chrono Ti-01 Minimal Watch',
    category: 'wearables',
    categoryLabel: 'Wearables',
    price: 289,
    originalPrice: 329,
    discount: 12,
    rating: 4.9,
    reviewCount: 215,
    stock: 9,
    featured: true,
    badge: 'Editor Pick',
    shortDesc: 'Grade-5 brushed titanium timepiece with sapphire crystal and 14-day smart telemetry.',
    description:
      'Combines Swiss-inspired analog proportions with a concealed e-ink sub-dial for heart rate, sleep recovery, and discreet notifications.',
    colors: ['Brushed Titanium', 'Stealth DLC'],
    colorHex: ['#8c929e', '#1a1c22'],
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    specs: {
      Case: '40mm Grade-5 Titanium',
      Crystal: 'Domed Sapphire (AR Coated)',
      WaterResistance: '10 ATM / 100m',
      Battery: '14 Days'
    }
  },
  {
    id: 'aura-health-ring',
    name: 'Aura Biometric Ring Gen 3',
    category: 'wearables',
    categoryLabel: 'Wearables',
    price: 249,
    originalPrice: 249,
    discount: 0,
    rating: 4.7,
    reviewCount: 141,
    stock: 22,
    featured: false,
    badge: 'New',
    shortDesc: 'Featherlight 2.8g titanium ring tracking HRV, sleep stages, and readiness.',
    description:
      'No screen, no distractions. Precision optical sensors sample your biometrics continuously and sync seamlessly every morning.',
    colors: ['Raw Titanium', 'Brushed Gold', 'Matte Black'],
    colorHex: ['#a8aeb8', '#d4af37', '#20222a'],
    image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=80',
    specs: {
      Material: 'PVD Titanium',
      Weight: '2.8g – 3.4g',
      Battery: '7 Days',
      Sensors: 'PPG, NTC Temp, 3D Accelerometer'
    }
  },
  {
    id: 'monolith-mech-65',
    name: 'Monolith 65% CNC Keyboard',
    category: 'workspace',
    categoryLabel: 'Desk & Workspace',
    price: 199,
    originalPrice: 239,
    discount: 17,
    rating: 4.9,
    reviewCount: 310,
    stock: 7,
    featured: true,
    badge: 'Top Rated',
    shortDesc: 'Gasket-mounted 65% mechanical keyboard machined from a solid block of 6063 aluminum.',
    description:
      'Hot-swappable PCB with QMK/VIA support, tri-mode wireless, lubricated tactile switches, and a brass internal weight for a deep, clean acoustic profile.',
    colors: ['Anodized Charcoal', 'E-White', 'Cobalt'],
    colorHex: ['#242730', '#f0f1f5', '#3b5bdb'],
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
    specs: {
      Layout: '65% (67 Keys + Rotary Knob)',
      Mount: 'Poron Gasket Mount',
      Switches: 'Nova Tactile 55g (Hot-Swap)',
      Battery: '4000mAh Tri-Mode'
    }
  },
  {
    id: 'lumen-desk-bar',
    name: 'Lumen Pro Monitor Light Bar',
    category: 'workspace',
    categoryLabel: 'Desk & Workspace',
    price: 119,
    originalPrice: 119,
    discount: 0,
    rating: 4.8,
    reviewCount: 76,
    stock: 19,
    featured: false,
    badge: '',
    shortDesc: 'Asymmetric optical desk light with wireless rotary dimmer and CRI 97+.',
    description:
      'Illuminates your desk surface evenly with zero screen glare. Adjust color temperature from warm 2700K to crisp 6500K via the weighted wireless puck.',
    colors: ['Matte Black', 'Space Grey'],
    colorHex: ['#1c1e24', '#636875'],
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80',
    specs: {
      CRI: 'Ra > 97',
      ColorTemp: '2700K – 6500K Stepless',
      Control: '2.4GHz Wireless Puck',
      Power: 'USB-C 5V/1.5A'
    }
  },
  {
    id: 'halo-ambient-lamp',
    name: 'Halo Glass Ambient Lamp',
    category: 'home',
    categoryLabel: 'Minimalist Home',
    price: 159,
    originalPrice: 189,
    discount: 16,
    rating: 4.8,
    reviewCount: 64,
    stock: 3,
    featured: true,
    badge: 'Limited',
    shortDesc: 'Hand-blown opal glass dome with warm-dimming brass base.',
    description:
      'Casts a soft, sunset-inspired glow across shelves and bedside tables. Touch-capacitive base cycles through 4 calibrated warmth presets.',
    colors: ['Opal & Brass', 'Smoked Glass'],
    colorHex: ['#e8d5b7', '#4a4d57'],
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    specs: {
      Diffuser: 'Mouth-Blown Opal Glass',
      Base: 'Machined Solid Brass',
      Lumens: '450 lm (Dimmable)',
      Cord: '2m Braided Linen'
    }
  },
  {
    id: 'terra-ceramic-diffuser',
    name: 'Terra Stone Ultrasonic Diffuser',
    category: 'home',
    categoryLabel: 'Minimalist Home',
    price: 89,
    originalPrice: 89,
    discount: 0,
    rating: 4.6,
    reviewCount: 53,
    stock: 25,
    featured: false,
    badge: '',
    shortDesc: 'Matte stoneware essential oil diffuser with whisper-quiet 18dB operation.',
    description:
      'Sculptural ceramic cover conceals a 180ml reservoir with 4-hour and 8-hour intermittent mist modes plus auto shut-off.',
    colors: ['Terracotta', 'Sandstone', 'Basalt'],
    colorHex: ['#b5654d', '#d8cfc2', '#2f3138'],
    image: 'https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=900&q=80',
    specs: {
      Capacity: '180 ml',
      Runtime: 'Up to 8 Hours',
      Noise: '< 18 dB',
      Material: 'Hand-Finished Stoneware'
    }
  }
];

export const PROMO_CODES = {
  NOVA10: { code: 'NOVA10', type: 'percent', value: 10, label: '10% off your order' },
  SAVE25: { code: 'SAVE25', type: 'flat', value: 25, label: '$25 flat discount' },
  FREESHIP: { code: 'FREESHIP', type: 'freeship', value: 0, label: 'Free express shipping' }
};
