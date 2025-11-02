import { NextResponse } from 'next/server';
import { getAgent } from '@/lib/agent-singleton';

export async function GET() {
  try {
    const agent = getAgent();
    const logs = agent.getLogs();
    return NextResponse.json(logs);
  } catch (error) {
    console.error('Error getting logs:', error);
    return NextResponse.json(
      { error: 'Failed to get logs' },
      { status: 500 }
    );
  }
}
