export const SKINS = [
  {
    id: 'strawberry',
    name: '草莓',
    price: 0,
    colors: {
      base1: '#ff8b55',
      base2: '#c83428',
      base3: '#620d0d',
      glow: 'rgba(255,90,60,0.4)',
      syrup1: 'rgba(255,245,210,0.4)',
      syrup2: 'rgba(255,185,120,0.22)',
      syrup3: 'rgba(255,120,50,0)',
      stick: '#2f1d16',
      seed: '#ffd8aa',
      seedRing: 'rgba(0,0,0,0.18)',
    },
  },
  {
    id: 'pineapple',
    name: '菠萝',
    price: 380,
    colors: {
      base1: '#ffe884',
      base2: '#f1b400',
      base3: '#9f6800',
      glow: 'rgba(255,210,60,0.42)',
      syrup1: 'rgba(255,250,190,0.42)',
      syrup2: 'rgba(255,220,130,0.24)',
      syrup3: 'rgba(255,170,60,0)',
      stick: '#5e3f0f',
      seed: '#8a5a06',
      seedRing: 'rgba(255,255,255,0.08)',
    },
  },
  {
    id: 'kiwi',
    name: '猕猴桃',
    price: 520,
    colors: {
      base1: '#b7ff86',
      base2: '#4faf3d',
      base3: '#1e5f22',
      glow: 'rgba(115,220,90,0.4)',
      syrup1: 'rgba(225,255,210,0.38)',
      syrup2: 'rgba(170,255,135,0.2)',
      syrup3: 'rgba(110,210,90,0)',
      stick: '#3e2d1b',
      seed: '#1e1e1f',
      seedRing: 'rgba(255,255,255,0.14)',
    },
  },
];

export const SKIN_MAP = SKINS.reduce((acc, skin) => {
  acc[skin.id] = skin;
  return acc;
}, {});

export const DEFAULT_SKIN_ID = 'strawberry';

export const SIGNIN_REWARDS = [100, 120, 140, 180, 220, 280, 360];
