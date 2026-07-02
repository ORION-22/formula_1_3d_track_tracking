// src/utils/constants.js
// 2026 F1 Season — 11 teams, 22 drivers

export const TEAM_COLORS = {
  'McLaren': '#FF8000',
  'Red Bull Racing': '#3671C6',
  'Ferrari': '#E8002D',
  'Mercedes': '#27F4D2',
  'Aston Martin': '#229971',
  'Alpine': '#FF87BC',
  'Williams': '#64C4FF',
  'Racing Bulls': '#6692FF',
  'Audi': '#990000',
  'Cadillac': '#C0C0C0',
  'Haas': '#B6BABD',
}

export const DRIVER_INFO = {
  // McLaren
  1:  { abbr: 'NOR', name: 'Lando Norris', team: 'McLaren' },
  81: { abbr: 'PIA', name: 'Oscar Piastri', team: 'McLaren' },
  // Red Bull Racing
  3:  { abbr: 'VER', name: 'Max Verstappen', team: 'Red Bull Racing' },
  35: { abbr: 'HAD', name: 'Isack Hadjar', team: 'Red Bull Racing' },
  // Ferrari
  44: { abbr: 'HAM', name: 'Lewis Hamilton', team: 'Ferrari' },
  16: { abbr: 'LEC', name: 'Charles Leclerc', team: 'Ferrari' },
  // Mercedes
  63: { abbr: 'RUS', name: 'George Russell', team: 'Mercedes' },
  12: { abbr: 'ANT', name: 'Kimi Antonelli', team: 'Mercedes' },
  // Aston Martin
  14: { abbr: 'ALO', name: 'Fernando Alonso', team: 'Aston Martin' },
  18: { abbr: 'STR', name: 'Lance Stroll', team: 'Aston Martin' },
  // Alpine
  10: { abbr: 'GAS', name: 'Pierre Gasly', team: 'Alpine' },
  7:  { abbr: 'DOO', name: 'Jack Doohan', team: 'Alpine' },
  // Williams
  55: { abbr: 'SAI', name: 'Carlos Sainz', team: 'Williams' },
  23: { abbr: 'ALB', name: 'Alex Albon', team: 'Williams' },
  // Racing Bulls
  22: { abbr: 'TSU', name: 'Yuki Tsunoda', team: 'Racing Bulls' },
  30: { abbr: 'LAW', name: 'Liam Lawson', team: 'Racing Bulls' },
  // Audi
  27: { abbr: 'HUL', name: 'Nico Hulkenberg', team: 'Audi' },
  5:  { abbr: 'BOR', name: 'Gabriel Bortoleto', team: 'Audi' },
  // Cadillac (NEW for 2026!)
  77: { abbr: 'BOT', name: 'Valtteri Bottas', team: 'Cadillac' },
  11: { abbr: 'PER', name: 'Sergio Perez', team: 'Cadillac' },
  // Haas
  31: { abbr: 'OCO', name: 'Esteban Ocon', team: 'Haas' },
  87: { abbr: 'BEA', name: 'Oliver Bearman', team: 'Haas' },
}

// Get all driver numbers
export const ALL_DRIVERS = Object.keys(DRIVER_INFO).map(Number)

// Team groupings for sidebar display
export const TEAMS = [
  { name: 'McLaren', drivers: [1, 81] },
  { name: 'Red Bull Racing', drivers: [3, 35] },
  { name: 'Ferrari', drivers: [44, 16] },
  { name: 'Mercedes', drivers: [63, 12] },
  { name: 'Aston Martin', drivers: [14, 18] },
  { name: 'Alpine', drivers: [10, 7] },
  { name: 'Williams', drivers: [55, 23] },
  { name: 'Racing Bulls', drivers: [22, 30] },
  { name: 'Audi', drivers: [27, 5] },
  { name: 'Cadillac', drivers: [77, 11] },
  { name: 'Haas', drivers: [31, 87] },
]

// Tire compound colors
export const TIRE_COLORS = {
  SOFT: '#ff3333',
  MEDIUM: '#ffcc00',
  HARD: '#ffffff',
  INTERMEDIATE: '#44cc44',
  WET: '#4488ff',
}