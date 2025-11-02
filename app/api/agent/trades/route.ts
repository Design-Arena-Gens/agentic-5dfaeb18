import { NextResponse } from 'next/server';
import { getAgent } from '@/lib/agent-singleton';

export async function GET() {
  try {
    const agent = getAgent();
    const trades = agent.getTrades();
    return NextResponse.json(trades);
  } catch (error) {
    console.error('Error getting trades:', error);
    return NextResponse.json(
      { error: 'Failed to get trades' },
      { status: 500 }
    );
  }
}
