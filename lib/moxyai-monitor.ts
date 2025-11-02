import axios from 'axios';
import { MoxyAITrade } from '@/types';

export class MoxyAIMonitor {
  private apiUrl: string;
  private apiKey: string;
  private lastTradeId: string | null = null;

  constructor(apiUrl: string, apiKey: string) {
    this.apiUrl = apiUrl;
    this.apiKey = apiKey;
  }

  async checkForNewTrades(): Promise<MoxyAITrade[]> {
    try {
      // Simulate fetching trades from MoxyAI
      // In production, this would make actual API calls to MoxyAI
      const response = await this.fetchMoxyAITrades();

      if (!response || response.length === 0) {
        return [];
      }

      // Filter for new trades only
      const newTrades = this.filterNewTrades(response);

      if (newTrades.length > 0) {
        this.lastTradeId = newTrades[newTrades.length - 1].timestamp;
      }

      return newTrades;
    } catch (error) {
      console.error('Error checking MoxyAI for new trades:', error);
      throw error;
    }
  }

  private async fetchMoxyAITrades(): Promise<MoxyAITrade[]> {
    try {
      // This is a placeholder for actual MoxyAI API integration
      // Replace with actual API endpoint and authentication
      const response = await axios.get(`${this.apiUrl}/api/trades`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });

      return response.data.trades || [];
    } catch (error: any) {
      // If MoxyAI API is not accessible, return empty array
      // In production, implement proper error handling
      if (error.code === 'ENOTFOUND' || error.response?.status === 404) {
        console.log('MoxyAI API not accessible (demo mode)');
        return [];
      }
      throw error;
    }
  }

  private filterNewTrades(trades: MoxyAITrade[]): MoxyAITrade[] {
    if (!this.lastTradeId) {
      return trades;
    }

    const lastTradeTime = new Date(this.lastTradeId).getTime();
    return trades.filter(trade => {
      const tradeTime = new Date(trade.timestamp).getTime();
      return tradeTime > lastTradeTime;
    });
  }

  async validateTrade(trade: MoxyAITrade): Promise<boolean> {
    // Validate trade parameters
    if (!trade.pair || !trade.direction || !trade.entryPrice) {
      return false;
    }

    if (trade.lotSize <= 0) {
      return false;
    }

    if (trade.stopLoss && trade.direction === 'BUY' && trade.stopLoss >= trade.entryPrice) {
      return false;
    }

    if (trade.stopLoss && trade.direction === 'SELL' && trade.stopLoss <= trade.entryPrice) {
      return false;
    }

    if (trade.takeProfit && trade.direction === 'BUY' && trade.takeProfit <= trade.entryPrice) {
      return false;
    }

    if (trade.takeProfit && trade.direction === 'SELL' && trade.takeProfit >= trade.entryPrice) {
      return false;
    }

    return true;
  }
}
