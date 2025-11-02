import { NextResponse } from 'next/server';
import { getAgent } from '@/lib/agent-singleton';

export async function POST() {
  try {
    const agent = getAgent();
    await agent.start();
    return NextResponse.json({ success: true, message: 'Agent started' });
  } catch (error) {
    console.error('Error starting agent:', error);
    return NextResponse.json(
      { error: 'Failed to start agent' },
      { status: 500 }
    );
  }
}
