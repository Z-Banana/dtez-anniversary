import { NextResponse } from 'next/server';
import turso, { initDatabase } from '@/lib/db';

export async function GET() {
  try {
    await initDatabase();
    const result = await turso.execute(`
      SELECT id, nickname, message, created_at 
      FROM blessings 
      ORDER BY created_at DESC 
      LIMIT 20
    `);
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('获取祝福失败:', error);
    return NextResponse.json({ error: '获取祝福失败' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { nickname, message } = await request.json();
    
    if (!nickname || !message || nickname.trim() === '' || message.trim() === '') {
      return NextResponse.json({ error: '昵称和祝福内容不能为空' }, { status: 400 });
    }
    if (nickname.length > 20 || message.length > 200) {
      return NextResponse.json({ error: '昵称不超过20字，祝福不超过200字' }, { status: 400 });
    }

    await initDatabase();
    const result = await turso.execute({
      sql: 'INSERT INTO blessings (nickname, message) VALUES (?, ?)',
      args: [nickname.trim(), message.trim()]
    });
    
    return NextResponse.json({ success: true, id: result.lastInsertRowid });
  } catch (error) {
    console.error('提交祝福失败:', error);
    return NextResponse.json({ error: '提交祝福失败' }, { status: 500 });
  }
}