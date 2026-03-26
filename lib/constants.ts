export const MIN_TRADES = 10;
export const MIN_WIN_RATE = 60;
export const MIN_TOTAL_PNL = 0;
export const MAX_QUALIFYING_DRAWDOWN = 15;
export const SLASH_DRAWDOWN_THRESHOLD = 30;

export const DEFAULT_BORROW_CAP = 50;
export const PREMIUM_BORROW_CAP = 80;
export const DEFAULT_FEE_BPS = 800;
export const PREMIUM_FEE_BPS = 500;

export const MOCK_STARTING_BALANCE = 1000;
export const TRADING_RB_DURATION_SECONDS = 7 * 24 * 60 * 60;

export const PRICE_MOVE_SEQUENCE = [4.2, 2.8, -1.6, 3.5, 2.4, -2.1, 4.8, 2.2, -1.1, 3.1, 2.7, -2.8];

export const QUALIFICATION_RULES = [
  `Completed trades >= ${MIN_TRADES}`,
  `Win rate >= ${MIN_WIN_RATE}%`,
  `Total PnL > ${MIN_TOTAL_PNL}`,
  `Max drawdown <= ${MAX_QUALIFYING_DRAWDOWN}%`,
  "No violation flag"
] as const;
