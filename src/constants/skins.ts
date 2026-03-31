export interface SkinData {
  id: string;
  name: string;
  color: string;       // Primary ship color
  glowColor: string;   // Glow/trail color
  accentColor: string;  // Accent detail
  price: number;       // 0 = free/default
  emoji: string;       // Placeholder visual
}

export const SKINS: SkinData[] = [
  {
    id: 'default',
    name: 'Nova',
    color: '#00D4FF',
    glowColor: '#00D4FF',
    accentColor: '#FFFFFF',
    price: 0,
    emoji: '🚀',
  },
  {
    id: 'phantom',
    name: 'Phantom',
    color: '#8B5CF6',
    glowColor: '#A78BFA',
    accentColor: '#C4B5FD',
    price: 100,
    emoji: '👻',
  },
  {
    id: 'blaze',
    name: 'Blaze',
    color: '#FF6B35',
    glowColor: '#FF4500',
    accentColor: '#FFD700',
    price: 150,
    emoji: '🔥',
  },
  {
    id: 'frost',
    name: 'Frost',
    color: '#00FFE5',
    glowColor: '#00CED1',
    accentColor: '#E0FFFF',
    price: 150,
    emoji: '❄️',
  },
  {
    id: 'solar',
    name: 'Solar',
    color: '#FFD700',
    glowColor: '#FFA500',
    accentColor: '#FFFACD',
    price: 200,
    emoji: '☀️',
  },
  {
    id: 'nebula',
    name: 'Nebula',
    color: '#FF2D78',
    glowColor: '#FF69B4',
    accentColor: '#FFB6C1',
    price: 200,
    emoji: '🌌',
  },
  {
    id: 'void',
    name: 'Void',
    color: '#333355',
    glowColor: '#6666AA',
    accentColor: '#9999CC',
    price: 300,
    emoji: '🕳️',
  },
  {
    id: 'emerald',
    name: 'Emerald',
    color: '#00FF88',
    glowColor: '#00CC66',
    accentColor: '#AAFFCC',
    price: 250,
    emoji: '💎',
  },
  {
    id: 'crimson',
    name: 'Crimson',
    color: '#DC143C',
    glowColor: '#FF4444',
    accentColor: '#FF8888',
    price: 350,
    emoji: '🩸',
  },
];

export const DEFAULT_SKIN_ID = 'default';
