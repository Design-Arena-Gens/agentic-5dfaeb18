import { NextResponse } from 'next/server';
import { getAgent } from '@/lib/agent-singleton';

export async function POST(request: Request) {
  try {
    const { enabled } = await request.json();
    const agent = getAgent();
    agent.setEnabled(enabled);
    return NextResponse.json({ success: true, enabled });
  } catch (error) {
    console.error('Error toggling agent:', error);
    return NextResponse.json(
      { error: 'Failed to toggle agent' },
      { status: 500 }
    );
  }
}
