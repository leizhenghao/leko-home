/**
 * Netlify Function — /api/messages
 * 留言板 CRUD，使用 Netlify Blobs 存储
 */
import { getStore } from '@netlify/blobs';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'leleo886';

export default async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS });
  }

  const store = getStore('guestbook');
  const KEY = 'guestbook_messages';

  // ---- GET ----
  if (request.method === 'GET') {
    const messages = await store.get(KEY, { type: 'json' }) || [];
    return Response.json({ messages }, { headers: CORS });
  }

  // ---- POST ----
  if (request.method === 'POST') {
    try {
      const { name, message } = await request.json();

      if (!name?.trim()) return jsonErr(400, '名字不能为空', CORS);
      if (!message?.trim()) return jsonErr(400, '留言不能为空', CORS);
      if (name.trim().length > 20) return jsonErr(400, '名字不超过20字', CORS);
      if (message.trim().length > 500) return jsonErr(400, '留言不超过500字', CORS);

      const newMsg = {
        id: Date.now().toString(36) + '-' + crypto.randomUUID().slice(0, 6),
        name: stripHtml(name.trim()),
        message: stripHtml(message.trim()),
        time: Date.now(),
      };

      const messages = await store.get(KEY, { type: 'json' }) || [];
      messages.unshift(newMsg);
      if (messages.length > 500) messages.length = 500;
      await store.set(KEY, messages);

      return Response.json({ message: newMsg }, { status: 201, headers: CORS });
    } catch (e) {
      return jsonErr(500, '保存失败', CORS);
    }
  }

  // ---- DELETE（管理）----
  if (request.method === 'DELETE') {
    const auth = request.headers.get('Authorization') || '';
    if (auth !== `Bearer ${ADMIN_PASSWORD}`) return jsonErr(403, '密码错误', CORS);

    try {
      const { id } = await request.json();
      if (!id) return jsonErr(400, '缺少消息ID', CORS);

      let messages = await store.get(KEY, { type: 'json' }) || [];
      const before = messages.length;
      messages = messages.filter(m => m.id !== id);
      if (messages.length === before) return jsonErr(404, '消息不存在', CORS);

      await store.set(KEY, messages);
      return Response.json({ ok: true }, { headers: CORS });
    } catch (e) {
      return jsonErr(500, '删除失败', CORS);
    }
  }

  return jsonErr(405, 'Method Not Allowed', CORS);
};

function jsonErr(status, msg, headers) {
  return Response.json({ error: msg }, { status, headers });
}

function stripHtml(s) {
  return s.replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
