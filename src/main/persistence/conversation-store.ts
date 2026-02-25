import Database from 'better-sqlite3'
import { join } from 'path'
import { app } from 'electron'
import type { ChatMessage } from '../openclaw/types'

export class ConversationStore {
  private db: Database.Database

  constructor() {
    const dbPath = join(app.getPath('userData'), 'conversations.db')
    this.db = new Database(dbPath)
    this.db.pragma('journal_mode = WAL')
    this.db.pragma('foreign_keys = ON')
    this.init()
  }

  private init(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS conversations (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        attachments TEXT,
        status TEXT DEFAULT 'sent',
        idempotency_key TEXT UNIQUE,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_conversations_session
        ON conversations(session_id, created_at);

      CREATE INDEX IF NOT EXISTS idx_conversations_status
        ON conversations(status);

      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        title TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
    `)
  }

  saveMessage(message: ChatMessage): void {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO conversations
        (id, session_id, role, content, attachments, status, idempotency_key, created_at, updated_at)
      VALUES
        (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)

    stmt.run(
      message.id,
      message.sessionId,
      message.role,
      message.content,
      message.attachments ? JSON.stringify(message.attachments) : null,
      message.status,
      message.idempotencyKey || null,
      message.createdAt,
      message.updatedAt
    )
  }

  updateMessageStatus(id: string, status: string): void {
    this.db.prepare('UPDATE conversations SET status = ?, updated_at = ? WHERE id = ?').run(
      status,
      Date.now(),
      id
    )
  }

  getHistory(sessionId: string, limit = 50, before?: number): ChatMessage[] {
    const query = before
      ? `SELECT * FROM conversations WHERE session_id = ? AND created_at < ?
         ORDER BY created_at DESC LIMIT ?`
      : `SELECT * FROM conversations WHERE session_id = ?
         ORDER BY created_at DESC LIMIT ?`

    const rows = before
      ? (this.db.prepare(query).all(sessionId, before, limit) as Record<string, unknown>[])
      : (this.db.prepare(query).all(sessionId, limit) as Record<string, unknown>[])

    return rows.reverse().map(this.rowToMessage)
  }

  getAllSessions(): { id: string; title: string; updatedAt: number }[] {
    return this.db
      .prepare('SELECT * FROM sessions ORDER BY updated_at DESC')
      .all() as { id: string; title: string; updatedAt: number }[]
  }

  createSession(id: string, title: string): void {
    const now = Date.now()
    this.db
      .prepare('INSERT OR REPLACE INTO sessions (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)')
      .run(id, title, now, now)
  }

  private rowToMessage(row: Record<string, unknown>): ChatMessage {
    return {
      id: row.id as string,
      sessionId: row.session_id as string,
      role: row.role as ChatMessage['role'],
      content: row.content as string,
      attachments: row.attachments ? JSON.parse(row.attachments as string) : undefined,
      status: row.status as ChatMessage['status'],
      idempotencyKey: row.idempotency_key as string | undefined,
      createdAt: row.created_at as number,
      updatedAt: row.updated_at as number
    }
  }

  close(): void {
    this.db.close()
  }
}
