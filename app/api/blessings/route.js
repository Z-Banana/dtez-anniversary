import { NextResponse } from 'next/server';
import { createClient } from '@libsql/client';

// 直接创建客户端，不使用 initDatabase 的延迟
const turso = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

// 确保表存在
async function ensureTable() {
  try {
    await turso.execute(`
      CREATE TABLE IF NOT EXISTS blessings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nickname TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } catch (error) {
    console.error('创建表失败:', error);
    throw error;
  }
}

export async function GET() {
  try {
    await ensureTable();
    const result = await turso.execute(`
      SELECT id, nickname, message, created_at 
      FROM blessings 
      ORDER BY created_at DESC 
      LIMIT 20
    `);
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('获取祝福失败:', error);
    return NextResponse.json({ error: '获取祝福失败: ' + error.message }, { status: 500 });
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

    await ensureTable();
    const result = await turso.execute({
      sql: 'INSERT INTO blessings (nickname, message) VALUES (?, ?)',
      args: [nickname.trim(), message.trim()]
    });
    
    return NextResponse.json({ success: true, id: result.lastInsertRowid });
  } catch (error) {
    console.error('提交祝福失败:', error);
    return NextResponse.json({ error: '提交祝福失败: ' + error.message }, { status: 500 });
  }
}