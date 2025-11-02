import { NextResponse } from 'next/server';
import { getAgent } from '@/lib/agent-singleton';

export async function POST() {
  try {
    const agent = getAgent();
    agent.stop();
    return NextResponse.json({ success: true, message: 'Agent stopped' });
  } catch (error) {
    console.error('Error stopping agent:', error);
    return NextResponse.json(
      { error: 'Failed to stop agent' },
      { status: 500 }
    );
  }
}
