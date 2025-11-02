export interface Trade {
  id: string;
  timestamp: Date;
  pair: string;
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  lotSize: number;
  timeframe: string;
  stopLoss: number;
  takeProfit: number;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'RETRYING';
  errorMessage?: string;
  retryCount: number;
  platformOrderId?: string;
}

export interface TradeLog {
  id: string;
  timestamp: Date;
  tradeId: string;
  action: string;
  status: 'SUCCESS' | 'FAILED';
  message: string;
  details?: any;
}

export interface AgentStatus {
  isActive: boolean;
  lastCheck: Date;
  totalTrades: number;
  successfulTrades: number;
  failedTrades: number;
  uptime: number;
}

export interface TradingPlatformConfig {
  apiUrl: string;
  apiKey: string;
  apiSecret: string;
}

export interface MoxyAITrade {
  pair: string;
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  lotSize: number;
  timeframe: string;
  stopLoss: number;
  takeProfit: number;
  timestamp: string;
}
