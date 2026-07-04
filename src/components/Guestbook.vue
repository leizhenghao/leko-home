<template>
  <div class="guestbook-container">
    <!-- 留言列表 -->
    <div class="messages-section">
      <div v-if="loading" class="loading-state" align="center">
        <v-progress-circular indeterminate color="var(--leleo-vcard-color)"></v-progress-circular>
      </div>

      <div v-else-if="messages.length === 0" class="empty-state">
        <v-icon icon="mdi-message-text-outline" size="48" class="mb-3"></v-icon>
        <p>还没有留言，来说点什么吧 ~</p>
      </div>

      <div v-else class="messages-list" ref="messagesList">
        <div
          v-for="msg in messages"
          :key="msg.id"
          class="message-item"
        >
          <div class="message-header">
            <span class="message-author">{{ msg.name }}</span>
            <span class="message-time">{{ formatTime(msg.time) }}</span>
          </div>
          <div class="message-body">{{ msg.message }}</div>
        </div>
      </div>
    </div>

    <!-- 分割线 -->
    <v-divider class="my-4"></v-divider>

    <!-- 留言表单 -->
    <div class="form-section">
      <div class="form-title">💬 写下你想说的话</div>
      <v-text-field
        v-model="newName"
        label="你的名字"
        variant="outlined"
        density="comfortable"
        maxlength="20"
        hide-details="auto"
        class="mb-3"
        :rules="[v => !!v || '请输入名字']"
        rounded="lg"
      ></v-text-field>

      <v-textarea
        v-model="newMessage"
        label="留言内容"
        variant="outlined"
        density="comfortable"
        maxlength="500"
        hide-details="auto"
        class="mb-3"
        :rules="[v => !!v || '请输入留言内容']"
        rows="3"
        auto-grow
        rounded="lg"
        @keydown.enter.ctrl="submitMessage"
      ></v-textarea>

      <div class="form-actions">
        <span class="char-count">{{ newMessage.length }}/500</span>
        <v-btn
          variant="tonal"
          color="var(--leleo-vcard-color)"
          prepend-icon="mdi-send"
          :loading="submitting"
          @click="submitMessage"
          rounded="lg"
        >
          发送留言
        </v-btn>
      </div>

      <div v-if="errorMsg" class="error-msg mt-3">
        <v-icon icon="mdi-alert-circle" size="16"></v-icon>
        {{ errorMsg }}
      </div>
      <div v-if="successMsg" class="success-msg mt-3">
        <v-icon icon="mdi-check-circle" size="16"></v-icon>
        {{ successMsg }}
      </div>
    </div>
  </div>
</template>

<script>
const API_BASE = import.meta.env.VITE_API_BASE || '';
const STORAGE_KEY = 'leleo_guestbook_messages';
const USE_LOCAL = import.meta.env.DEV; // 本地开发用 localStorage，部署后用 Worker API

export default {
  name: 'Guestbook',
  data() {
    return {
      messages: [],
      newName: '',
      newMessage: '',
      loading: true,
      submitting: false,
      errorMsg: '',
      successMsg: '',
    };
  },
  mounted() {
    this.fetchMessages();
  },
  methods: {
    // ---- 本地 localStorage 模式 ----
    loadLocalMessages() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        this.messages = raw ? JSON.parse(raw) : [];
      } catch (e) {
        this.messages = [];
      }
    },
    saveLocalMessages() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.messages));
      } catch (e) {
        console.error('localStorage 写入失败:', e);
      }
    },

    // ---- 远程 API 模式 ----
    async fetchMessages() {
      this.loading = true;
      this.errorMsg = '';

      if (USE_LOCAL) {
        this.loadLocalMessages();
        this.loading = false;
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/api/messages`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        this.messages = data.messages || [];
      } catch (e) {
        console.error('获取留言失败，回退到本地:', e);
        this.loadLocalMessages();
        if (!this.messages.length) {
          this.errorMsg = '加载留言失败，请稍后再试';
        }
      } finally {
        this.loading = false;
      }
    },

    async submitMessage() {
      this.errorMsg = '';
      this.successMsg = '';

      const name = this.newName.trim();
      const message = this.newMessage.trim();

      if (!name) {
        this.errorMsg = '请输入你的名字';
        return;
      }
      if (!message) {
        this.errorMsg = '请输入留言内容';
        return;
      }

      this.submitting = true;

      // 本地模式
      if (USE_LOCAL) {
        const newMsg = {
          id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
          name,
          message,
          time: Date.now(),
        };
        this.messages.unshift(newMsg);
        this.saveLocalMessages();
        this.newName = '';
        this.newMessage = '';
        this.successMsg = '留言发送成功！（本地模式）';
        this.submitting = false;
        setTimeout(() => { this.successMsg = ''; }, 3000);
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/api/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, message }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `HTTP ${res.status}`);
        }

        const data = await res.json();
        // 添加到列表顶部
        this.messages.unshift(data.message);
        this.newName = '';
        this.newMessage = '';
        this.successMsg = '留言发送成功！';

        setTimeout(() => { this.successMsg = ''; }, 3000);
      } catch (e) {
        console.error('发送留言失败:', e);
        this.errorMsg = e.message || '发送失败，请稍后再试';
      } finally {
        this.submitting = false;
      }
    },

    formatTime(timestamp) {
      if (!timestamp) return '';
      const d = new Date(timestamp);
      const now = new Date();
      const diff = now - d;
      const minute = 60 * 1000;
      const hour = 60 * minute;
      const day = 24 * hour;

      if (diff < minute) return '刚刚';
      if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`;
      if (diff < day) return `${Math.floor(diff / hour)} 小时前`;

      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day2 = String(d.getDate()).padStart(2, '0');
      const h = String(d.getHours()).padStart(2, '0');
      const min = String(d.getMinutes()).padStart(2, '0');
      return `${y}-${m}-${day2} ${h}:${min}`;
    },
  },
};
</script>

<style scoped>
.guestbook-container {
  display: flex;
  flex-direction: column;
  height: 65vh;
  max-height: 600px;
}

.messages-section {
  flex: 1;
  overflow-y: auto;
  padding-right: 4px;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message-item {
  padding: 12px 16px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(4px);
  transition: background 0.2s;
}

.message-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.message-header {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 6px;
}

.message-author {
  font-weight: 700;
  font-size: 0.95rem;
  color: var(--leleo-vcard-color, #fff);
}

.message-time {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.5);
}

.message-body {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.5;
  word-break: break-word;
  white-space: pre-wrap;
}

.form-section {
  flex-shrink: 0;
}

.form-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--leleo-vcard-color, #fff);
  margin-bottom: 12px;
}

.form-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.char-count {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.4);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: rgba(255, 255, 255, 0.45);
}

.empty-state p {
  margin-top: 8px;
  font-size: 0.95rem;
}

.loading-state {
  padding: 60px 0;
}

.error-msg {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #ff6b6b;
  font-size: 0.85rem;
  padding: 8px 12px;
  border-radius: 8px;
  background: rgba(255, 107, 107, 0.1);
}

.success-msg {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #51cf66;
  font-size: 0.85rem;
  padding: 8px 12px;
  border-radius: 8px;
  background: rgba(81, 207, 102, 0.1);
}

/* 滚动条美化 */
.messages-section::-webkit-scrollbar {
  width: 5px;
}

.messages-section::-webkit-scrollbar-track {
  background: transparent;
}

.messages-section::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.messages-section::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.35);
}
</style>
