import { NextResponse } from 'next/server';
import { getAgent } from '@/lib/agent-singleton';

export async function GET() {
  try {
    const agent = getAgent();
    const status = agent.getStatus();
    return NextResponse.json(status);
  } catch (error) {
    console.error('Error getting agent status:', error);
    return NextResponse.json(
      { error: 'Failed to get agent status' },
      { status: 500 }
    );
  }
}
