/**
 * Leleo 主页 — Cloudflare Worker
 * 留言板 API + 网站配置 API + 静态资源回退
 */

const DEFAULT_PASSWORD = 'leleo886'; // 默认管理密码，可通过 ADMIN_PASSWORD 环境变量覆盖

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // --- 留言板 API ---
    if (path === '/api/messages') {
      return handleMessages(request, env);
    }

    // --- 网站配置 API ---
    if (path === '/api/config') {
      return handleConfig(request, env);
    }

    // --- 其他请求：回退到静态资源 ---
    return env.ASSETS.fetch(request);
  },
};

// ========== 权限校验 ==========

function getAdminPassword(env) {
  return env.ADMIN_PASSWORD || DEFAULT_PASSWORD;
}

function checkAuth(request, env) {
  const auth = request.headers.get('Authorization') || '';
  const token = auth.replace('Bearer ', '');
  return token === getAdminPassword(env);
}

// ========== 留言板 ==========

async function handleMessages(request, env) {
  const corsHeaders = buildCors('GET, POST, DELETE, OPTIONS');

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const kv = env.GUESTBOOK_KV;
  const KEY = 'guestbook_messages';

  // ---- GET ----
  if (request.method === 'GET') {
    try {
      const raw = await kv.get(KEY);
      const messages = raw ? JSON.parse(raw) : [];
      return new Response(JSON.stringify({ messages }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    } catch (e) {
      return jsonErr(500, '读取留言失败', corsHeaders);
    }
  }

  // ---- POST ----
  if (request.method === 'POST') {
    try {
      const body = await request.json();
      const { name, message } = body;

      if (!name || typeof name !== 'string' || !name.trim()) return jsonErr(400, '名字不能为空', corsHeaders);
      if (!message || typeof message !== 'string' || !message.trim()) return jsonErr(400, '留言不能为空', corsHeaders);
      if (name.trim().length > 20) return jsonErr(400, '名字不超过20字', corsHeaders);
      if (message.trim().length > 500) return jsonErr(400, '留言不超过500字', corsHeaders);

      const newMsg = {
        id: generateId(),
        name: stripHtml(name.trim()),
        message: stripHtml(message.trim()),
        time: Date.now(),
      };

      const raw = await kv.get(KEY);
      const messages = raw ? JSON.parse(raw) : [];
      messages.unshift(newMsg);
      if (messages.length > 500) messages.length = 500;
      await kv.put(KEY, JSON.stringify(messages));

      return new Response(JSON.stringify({ message: newMsg }), {
        status: 201,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    } catch (e) {
      if (e.statusCode) throw e;
      return jsonErr(500, '保存失败', corsHeaders);
    }
  }

  // ---- DELETE（管理）----
  if (request.method === 'DELETE') {
    if (!checkAuth(request, env)) return jsonErr(403, '密码错误', corsHeaders);
    try {
      const body = await request.json();
      const { id } = body || {};
      if (!id) return jsonErr(400, '缺少消息ID', corsHeaders);

      const raw = await kv.get(KEY);
      let messages = raw ? JSON.parse(raw) : [];
      const before = messages.length;
      messages = messages.filter(m => m.id !== id);
      if (messages.length === before) return jsonErr(404, '消息不存在', corsHeaders);

      await kv.put(KEY, JSON.stringify(messages));
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    } catch (e) {
      if (e.statusCode) throw e;
      return jsonErr(500, '删除失败', corsHeaders);
    }
  }

  return jsonErr(405, 'Method Not Allowed', corsHeaders);
}

// ========== 网站配置 ==========

async function handleConfig(request, env) {
  const corsHeaders = buildCors('GET, POST, OPTIONS');

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const kv = env.GUESTBOOK_KV;
  const KEY = 'site_config';

  // ---- GET（公开）----
  if (request.method === 'GET') {
    try {
      const raw = await kv.get(KEY);
      const config = raw ? JSON.parse(raw) : {};
      return new Response(JSON.stringify(config), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    } catch (e) {
      return jsonErr(500, '读取配置失败', corsHeaders);
    }
  }

  // ---- POST（管理）----
  if (request.method === 'POST') {
    if (!checkAuth(request, env)) return jsonErr(403, '密码错误', corsHeaders);

    try {
      const body = await request.json();
      // 基本校验
      if (typeof body !== 'object' || Array.isArray(body)) {
        return jsonErr(400, '配置格式错误', corsHeaders);
      }
      await kv.put(KEY, JSON.stringify(body));
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    } catch (e) {
      if (e.statusCode) throw e;
      return jsonErr(500, '保存配置失败', corsHeaders);
    }
  }

  return jsonErr(405, 'Method Not Allowed', corsHeaders);
}

// ========== 工具 ==========

function buildCors(methods) {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': methods,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

function jsonErr(status, msg, headers) {
  return new Response(JSON.stringify({ error: msg }), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

function stripHtml(s) {
  return s.replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function generateId() {
  return Date.now().toString(36) + '-' + crypto.randomUUID().slice(0, 6);
}
