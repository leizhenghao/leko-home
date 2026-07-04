/**
 * Netlify Function — /api/config
 * 网站配置读写，使用 Netlify Blobs 存储
 */
import { getStore } from '@netlify/blobs';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'leleo886';

export default async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS });
  }

  const store = getStore('guestbook');
  const KEY = 'site_config';

  // ---- GET ----
  if (request.method === 'GET') {
    const config = await store.get(KEY, { type: 'json' }) || {};
    return Response.json(config, { headers: CORS });
  }

  // ---- POST（管理）----
  if (request.method === 'POST') {
    const auth = request.headers.get('Authorization') || '';
    if (auth !== `Bearer ${ADMIN_PASSWORD}`) return Response.json({ error: '密码错误' }, { status: 403, headers: CORS });

    try {
      const body = await request.json();
      if (typeof body !== 'object' || Array.isArray(body)) {
        return Response.json({ error: '配置格式错误' }, { status: 400, headers: CORS });
      }
      delete body._ping; // 去掉用于验证密码的占位字段
      await store.set(KEY, body);
      return Response.json({ ok: true }, { headers: CORS });
    } catch (e) {
      return Response.json({ error: '保存配置失败' }, { status: 500, headers: CORS });
    }
  }

  return Response.json({ error: 'Method Not Allowed' }, { status: 405, headers: CORS });
};
