import { Trade, TradeLog, AgentStatus, MoxyAITrade } from '@/types';
import { MoxyAIMonitor } from './moxyai-monitor';
import { TradingPlatformClient } from './trading-platform';

export class TradeAgent {
  private monitor: MoxyAIMonitor;
  private platform: TradingPlatformClient;
  private isRunning: boolean = false;
  private trades: Trade[] = [];
  private logs: TradeLog[] = [];
  private checkInterval: number;
  private intervalId?: NodeJS.Timeout;
  private startTime: Date | null = null;
  private enabled: boolean = true;

  constructor(
    moxyApiUrl: string,
    moxyApiKey: string,
    platformApiUrl: string,
    platformApiKey: string,
    platformApiSecret: string,
    checkInterval: number = 5000
  ) {
    this.monitor = new MoxyAIMonitor(moxyApiUrl, moxyApiKey);
    this.platform = new TradingPlatformClient(platformApiUrl, platformApiKey, platformApiSecret);
    this.checkInterval = checkInterval;
  }

  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('Agent is already running');
      return;
    }

    console.log('Starting Trade Mirroring Agent...');
    this.isRunning = true;
    this.startTime = new Date();

    // Test platform connection
    const connected = await this.platform.testConnection();
    if (!connected) {
      this.addLog('SYSTEM', 'FAILED', 'Trading platform connection test failed - running in demo mode');
    } else {
      this.addLog('SYSTEM', 'SUCCESS', 'Successfully connected to trading platform');
    }

    // Start monitoring loop
    this.intervalId = setInterval(() => {
      this.checkAndMirrorTrades();
    }, this.checkInterval);

    // Run immediately
    this.checkAndMirrorTrades();

    this.addLog('SYSTEM', 'SUCCESS', 'Trade Mirroring Agent started');
  }

  stop(): void {
    if (!this.isRunning) {
      console.log('Agent is not running');
      return;
    }

    console.log('Stopping Trade Mirroring Agent...');
    this.isRunning = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }

    this.addLog('SYSTEM', 'SUCCESS', 'Trade Mirroring Agent stopped');
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    this.addLog('SYSTEM', 'SUCCESS', `Trade mirroring ${enabled ? 'enabled' : 'disabled'}`);
  }

  private async checkAndMirrorTrades(): Promise<void> {
    if (!this.enabled) {
      return;
    }

    try {
      // Check for new trades from MoxyAI
      const newTrades = await this.monitor.checkForNewTrades();

      if (newTrades.length === 0) {
        return;
      }

      console.log(`Found ${newTrades.length} new trade(s) from MoxyAI`);

      // Process each new trade
      for (const moxyTrade of newTrades) {
        await this.mirrorTrade(moxyTrade);
      }
    } catch (error: any) {
      console.error('Error in monitoring loop:', error);
      this.addLog('SYSTEM', 'FAILED', `Monitoring error: ${error.message}`);
    }
  }

  private async mirrorTrade(moxyTrade: MoxyAITrade): Promise<void> {
    // Validate trade parameters
    const isValid = await this.monitor.validateTrade(moxyTrade);

    if (!isValid) {
      this.addLog('VALIDATION', 'FAILED', `Invalid trade parameters for ${moxyTrade.pair}`);
      return;
    }

    // Create trade record
    const trade: Trade = {
      id: `TRADE_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      pair: moxyTrade.pair,
      direction: moxyTrade.direction,
      entryPrice: moxyTrade.entryPrice,
      lotSize: moxyTrade.lotSize,
      timeframe: moxyTrade.timeframe,
      stopLoss: moxyTrade.stopLoss,
      takeProfit: moxyTrade.takeProfit,
      status: 'PENDING',
      retryCount: 0
    };

    this.trades.push(trade);
    this.addLog(trade.id, 'SUCCESS', `New trade detected: ${trade.pair} ${trade.direction}`);

    // Execute trade with retry logic
    await this.executeTrade(trade);
  }

  private async executeTrade(trade: Trade, retryAttempt: number = 0): Promise<void> {
    const maxRetries = 3;

    try {
      this.updateTradeStatus(trade.id, 'PENDING');
      this.addLog(trade.id, 'SUCCESS', `Executing trade on platform (attempt ${retryAttempt + 1})`);

      // Execute trade on trading platform
      const moxyTrade: MoxyAITrade = {
        pair: trade.pair,
        direction: trade.direction,
        entryPrice: trade.entryPrice,
        lotSize: trade.lotSize,
        timeframe: trade.timeframe,
        stopLoss: trade.stopLoss,
        takeProfit: trade.takeProfit,
        timestamp: trade.timestamp.toISOString()
      };

      const result = await this.platform.executeTrade(moxyTrade);

      if (result.success) {
        trade.platformOrderId = result.orderId;
        this.updateTradeStatus(trade.id, 'SUCCESS');
        this.addLog(
          trade.id,
          'SUCCESS',
          `Trade executed successfully. Order ID: ${result.orderId}`
        );
      } else {
        throw new Error(result.error || 'Unknown error');
      }
    } catch (error: any) {
      console.error(`Error executing trade ${trade.id}:`, error);

      if (retryAttempt < maxRetries) {
        trade.retryCount = retryAttempt + 1;
        this.updateTradeStatus(trade.id, 'RETRYING');
        this.addLog(
          trade.id,
          'FAILED',
          `Trade execution failed: ${error.message}. Retrying...`
        );

        // Exponential backoff
        const delay = Math.pow(2, retryAttempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));

        await this.executeTrade(trade, retryAttempt + 1);
      } else {
        trade.errorMessage = error.message;
        this.updateTradeStatus(trade.id, 'FAILED');
        this.addLog(
          trade.id,
          'FAILED',
          `Trade execution failed after ${maxRetries} attempts: ${error.message}`
        );
      }
    }
  }

  private updateTradeStatus(tradeId: string, status: Trade['status']): void {
    const trade = this.trades.find(t => t.id === tradeId);
    if (trade) {
      trade.status = status;
    }
  }

  private addLog(tradeId: string, status: 'SUCCESS' | 'FAILED', message: string, details?: any): void {
    const log: TradeLog = {
      id: `LOG_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      tradeId,
      action: message,
      status,
      message,
      details
    };

    this.logs.push(log);

    // Keep only last 1000 logs
    if (this.logs.length > 1000) {
      this.logs = this.logs.slice(-1000);
    }
  }

  getStatus(): AgentStatus {
    const successfulTrades = this.trades.filter(t => t.status === 'SUCCESS').length;
    const failedTrades = this.trades.filter(t => t.status === 'FAILED').length;
    const uptime = this.startTime ? Date.now() - this.startTime.getTime() : 0;

    return {
      isActive: this.isRunning && this.enabled,
      lastCheck: new Date(),
      totalTrades: this.trades.length,
      successfulTrades,
      failedTrades,
      uptime
    };
  }

  getTrades(): Trade[] {
    return [...this.trades].reverse(); // Most recent first
  }

  getLogs(): TradeLog[] {
    return [...this.logs].reverse(); // Most recent first
  }

  clearData(): void {
    this.trades = [];
    this.logs = [];
    this.addLog('SYSTEM', 'SUCCESS', 'Trade history and logs cleared');
  }
}
