<template>
  <div class="admin-container">
    <!-- 未登录 -->
    <div v-if="!authed" class="login-section">
      <div class="login-title">🔐 管理登录</div>
      <v-text-field
        v-model="password"
        label="管理密码"
        variant="outlined"
        type="password"
        hide-details="auto"
        rounded="lg"
        class="mb-3"
        @keydown.enter="login"
      ></v-text-field>
      <v-btn block variant="tonal" color="var(--leleo-vcard-color)" @click="login" :loading="loggingIn">
        登录
      </v-btn>
      <div v-if="loginErr" class="login-err mt-3">{{ loginErr }}</div>
    </div>

    <!-- 已登录 -->
    <div v-else class="admin-main">
      <div class="admin-header">
        <span>⚙️ 网站管理</span>
        <v-btn size="small" variant="text" @click="logout">退出</v-btn>
      </div>

      <v-tabs v-model="tab" density="compact" color="var(--leleo-vcard-color)" class="mb-4">
        <v-tab value="basic">基本信息</v-tab>
        <v-tab value="skills">技能标签</v-tab>
        <v-tab value="projects">项目卡片</v-tab>
        <v-tab value="messages">留言管理</v-tab>
      </v-tabs>

      <v-tabs-window v-model="tab">
        <!-- ====== 基本信息 ====== -->
        <v-tabs-window-item value="basic">
          <v-text-field v-model="editConfig.avatar" label="头像地址" variant="outlined" density="compact" rounded="lg" class="mb-2" hide-details></v-text-field>
          <v-text-field v-model="editConfig.welcometitle" label="欢迎标题" variant="outlined" density="compact" rounded="lg" class="mb-2" hide-details></v-text-field>
          <v-text-field v-model="editConfig.themecolor" label="主题色" variant="outlined" density="compact" rounded="lg" class="mb-2" hide-details></v-text-field>
          <v-text-field v-model="editConfig.welcometitlecolor" label="标题色" variant="outlined" density="compact" rounded="lg" class="mb-2" hide-details></v-text-field>
          <v-row class="mb-2">
            <v-col cols="6"><v-text-field v-model.number="editConfig.brightness" label="亮度 %" type="number" variant="outlined" density="compact" rounded="lg" hide-details></v-text-field></v-col>
            <v-col cols="6"><v-text-field v-model.number="editConfig.blur" label="模糊 px" type="number" variant="outlined" density="compact" rounded="lg" hide-details></v-text-field></v-col>
          </v-row>
          <v-btn block variant="tonal" color="var(--leleo-vcard-color)" @click="saveConfig" :loading="saving">保存</v-btn>
          <div v-if="saveMsg" class="save-msg mt-2">{{ saveMsg }}</div>
        </v-tabs-window-item>

        <!-- ====== 技能标签 ====== -->
        <v-tabs-window-item value="skills">
          <div class="section-label">个人标签（逗号分隔）</div>
          <v-textarea v-model="tagsStr" variant="outlined" density="compact" rounded="lg" rows="2" hide-details class="mb-3"></v-textarea>
          <div class="section-label">技能（逗号分隔）</div>
          <v-textarea v-model="skillsStr" variant="outlined" density="compact" rounded="lg" rows="2" hide-details class="mb-3"></v-textarea>
          <v-btn block variant="tonal" color="var(--leleo-vcard-color)" @click="saveConfig" :loading="saving">保存</v-btn>
          <div v-if="saveMsg" class="save-msg mt-2">{{ saveMsg }}</div>
        </v-tabs-window-item>

        <!-- ====== 项目卡片 ====== -->
        <v-tabs-window-item value="projects">
          <div v-for="(card, i) in editConfig.projectcards" :key="i" class="project-edit-card mb-3">
            <div class="project-edit-title">卡片 {{ i + 1 }}：{{ card.title }}</div>
            <v-text-field v-model="card.img" label="封面图" variant="outlined" density="compact" rounded="lg" hide-details class="mb-1"></v-text-field>
            <v-text-field v-model="card.title" label="标题" variant="outlined" density="compact" rounded="lg" hide-details class="mb-1"></v-text-field>
            <v-text-field v-model="card.subtitle" label="副标题" variant="outlined" density="compact" rounded="lg" hide-details class="mb-1"></v-text-field>
            <v-textarea v-model="card.text" label="描述" variant="outlined" density="compact" rounded="lg" rows="2" hide-details class="mb-1"></v-textarea>
            <v-text-field v-model="card.go" label="按钮文字" variant="outlined" density="compact" rounded="lg" hide-details class="mb-1"></v-text-field>
          </div>
          <v-btn block variant="tonal" color="var(--leleo-vcard-color)" @click="saveConfig" :loading="saving">保存</v-btn>
          <div v-if="saveMsg" class="save-msg mt-2">{{ saveMsg }}</div>
        </v-tabs-window-item>

        <!-- ====== 留言管理 ====== -->
        <v-tabs-window-item value="messages">
          <div v-if="msgsLoading" class="text-center pa-4">
            <v-progress-circular indeterminate></v-progress-circular>
          </div>
          <div v-else-if="allMessages.length === 0" class="text-center pa-4" style="color: rgba(255,255,255,0.5);">
            暂无留言
          </div>
          <div v-else class="msg-list">
            <div v-for="msg in allMessages" :key="msg.id" class="msg-item">
              <div>
                <div class="msg-name">{{ msg.name }} <span class="msg-time">{{ fmtTime(msg.time) }}</span></div>
                <div class="msg-text">{{ msg.message }}</div>
              </div>
              <v-btn icon="mdi-delete" size="x-small" variant="text" color="red" @click="delMsg(msg.id)"></v-btn>
            </div>
          </div>
        </v-tabs-window-item>
      </v-tabs-window>
    </div>
  </div>
</template>

<script>
const API = import.meta.env.VITE_API_BASE || '';

export default {
  name: 'AdminPanel',
  data() {
    return {
      password: '',
      authed: false,
      loggingIn: false,
      loginErr: '',
      tab: 'basic',
      editConfig: {},
      tagsStr: '',
      skillsStr: '',
      saving: false,
      saveMsg: '',
      allMessages: [],
      msgsLoading: false,
    };
  },
  methods: {
    login() {
      this.loginErr = '';
      this.loggingIn = true;
      // 用 POST /api/config 验证密码
      fetch(`${API}/api/config`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.password}`,
        },
        body: JSON.stringify({ _ping: true }),
      })
        .then(r => {
          if (r.ok) {
            this.authed = true;
            this.loadAll();
          } else if (r.status === 403) {
            this.loginErr = '密码错误';
          } else {
            this.loginErr = '连接失败，请确认已部署 Worker';
          }
        })
        .catch(() => { this.loginErr = '网络错误，请稍后再试'; })
        .finally(() => { this.loggingIn = false; });
    },
    logout() {
      this.authed = false;
      this.password = '';
      this.editConfig = {};
    },
    loadAll() {
      this.loadConfig();
      this.loadMessages();
    },
    async loadConfig() {
      try {
        const r = await fetch(`${API}/api/config`);
        const data = await r.json();
        this.editConfig = {
          avatar: data.avatar || '',
          welcometitle: data.welcometitle || '',
          themecolor: data.themecolor || '',
          welcometitlecolor: data.welcometitlecolor || '',
          brightness: data.brightness ?? 85,
          blur: data.blur ?? 5,
          tags: data.tags || [],
          skills: data.skills || [],
          projectcards: data.projectcards || [],
        };
        this.tagsStr = (this.editConfig.tags || []).join(', ');
        this.skillsStr = (this.editConfig.skills || []).join(', ');
      } catch (e) {
        console.error('加载配置失败', e);
      }
    },
    async loadMessages() {
      this.msgsLoading = true;
      try {
        const r = await fetch(`${API}/api/messages`);
        const data = await r.json();
        this.allMessages = data.messages || [];
      } catch (e) { console.error(e); }
      finally { this.msgsLoading = false; }
    },
    async saveConfig() {
      this.saveMsg = '';
      this.saving = true;

      // 将字符串转回数组
      this.editConfig.tags = this.tagsStr.split(/[,，]/).map(s => s.trim()).filter(Boolean);
      this.editConfig.skills = this.skillsStr.split(/[,，]/).map(s => s.trim()).filter(Boolean);

      try {
        const r = await fetch(`${API}/api/config`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.password}`,
          },
          body: JSON.stringify(this.editConfig),
        });
        if (r.ok) {
          this.saveMsg = '✅ 保存成功！刷新页面即可看到效果';
          // 同步更新页面
          this.$emit('config-updated', this.editConfig);
        } else {
          this.saveMsg = '❌ 保存失败';
        }
      } catch (e) {
        this.saveMsg = '❌ 网络错误';
      }
      this.saving = false;
      setTimeout(() => { this.saveMsg = ''; }, 4000);
    },
    async delMsg(id) {
      try {
        const r = await fetch(`${API}/api/messages`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.password}`,
          },
          body: JSON.stringify({ id }),
        });
        if (r.ok) {
          this.allMessages = this.allMessages.filter(m => m.id !== id);
        }
      } catch (e) { console.error(e); }
    },
    fmtTime(ts) {
      if (!ts) return '';
      const d = new Date(ts);
      return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
    },
  },
};
</script>

<style scoped>
.admin-container {
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 4px;
}

.login-section {
  text-align: center;
  padding: 20px 0;
}
.login-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--leleo-vcard-color, #fff);
  margin-bottom: 20px;
}
.login-err {
  color: #ff6b6b;
  font-size: 0.85rem;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--leleo-vcard-color, #fff);
  margin-bottom: 8px;
}

.section-label {
  font-size: 0.85rem;
  color: rgba(255,255,255,0.6);
  margin-bottom: 6px;
}

.project-edit-card {
  padding: 12px;
  border-radius: 10px;
  background: rgba(255,255,255,0.04);
}
.project-edit-title {
  font-weight: 600;
  font-size: 0.85rem;
  color: var(--leleo-vcard-color, #fff);
  margin-bottom: 8px;
}

.msg-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.msg-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 10px;
  background: rgba(255,255,255,0.04);
}
.msg-name {
  font-weight: 600;
  font-size: 0.85rem;
  color: var(--leleo-vcard-color, #fff);
}
.msg-time {
  font-weight: 400;
  font-size: 0.7rem;
  color: rgba(255,255,255,0.4);
  margin-left: 8px;
}
.msg-text {
  font-size: 0.82rem;
  color: rgba(255,255,255,0.7);
  margin-top: 4px;
}

.save-msg {
  font-size: 0.85rem;
  text-align: center;
  color: #51cf66;
}

/* 滚动条 */
.admin-container::-webkit-scrollbar { width: 5px; }
.admin-container::-webkit-scrollbar-track { background: transparent; }
.admin-container::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 3px; }
</style>
