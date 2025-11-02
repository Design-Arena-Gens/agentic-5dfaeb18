import { NextResponse } from 'next/server';
import { getAgent } from '@/lib/agent-singleton';

export async function POST() {
  try {
    const agent = getAgent();
    agent.clearData();
    return NextResponse.json({ success: true, message: 'Data cleared' });
  } catch (error) {
    console.error('Error clearing data:', error);
    return NextResponse.json(
      { error: 'Failed to clear data' },
      { status: 500 }
    );
  }
}
