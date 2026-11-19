const canvas = wx.createCanvas();
const ctx = canvas.getContext('2d');

export const SCREEN_WIDTH = canvas.width;
export const SCREEN_HEIGHT = canvas.height;

// 三条赛道中心 X 坐标
export const LANE_COUNT = 3;
export const LANE_XS = [
  Math.floor(SCREEN_WIDTH * 0.20),
  Math.floor(SCREEN_WIDTH * 0.50),
  Math.floor(SCREEN_WIDTH * 0.80),
];

// 英雄脚底 Y（固定在屏幕下方约 75%）
export const HERO_BASE_Y = Math.floor(SCREEN_HEIGHT * 0.75);

export { canvas, ctx };
