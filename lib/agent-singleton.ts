import { TradeAgent } from './trade-agent';

let agentInstance: TradeAgent | null = null;

export function getAgent(): TradeAgent {
  if (!agentInstance) {
    const moxyApiUrl = process.env.MOXYAI_MONITOR_URL || 'https://moxyai.com';
    const moxyApiKey = process.env.MOXYAI_API_KEY || 'demo_key';
    const platformApiUrl = process.env.TRADING_PLATFORM_API_URL || 'https://api.yourbroker.com';
    const platformApiKey = process.env.TRADING_PLATFORM_API_KEY || 'demo_key';
    const platformApiSecret = process.env.TRADING_PLATFORM_API_SECRET || 'demo_secret';
    const checkInterval = parseInt(process.env.CHECK_INTERVAL_MS || '5000', 10);

    agentInstance = new TradeAgent(
      moxyApiUrl,
      moxyApiKey,
      platformApiUrl,
      platformApiKey,
      platformApiSecret,
      checkInterval
    );
  }

  return agentInstance;
}

export function resetAgent(): void {
  if (agentInstance) {
    agentInstance.stop();
    agentInstance = null;
  }
}
