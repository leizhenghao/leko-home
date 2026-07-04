<template>
  <div class="portfolio-container">
    <div class="file-list">
      <div
        v-for="(file, index) in files"
        :key="index"
        class="file-item"
      >
        <div class="file-icon">
          <v-icon :icon="file.icon || 'mdi-file-outline'" size="40"></v-icon>
        </div>
        <div class="file-info">
          <div class="file-name">{{ file.name }}</div>
          <div class="file-meta">
            <span class="file-desc">{{ file.desc }}</span>
            <span class="file-size">{{ file.size }}</span>
          </div>
        </div>
        <div class="file-actions">
          <v-btn
            variant="tonal"
            color="var(--leleo-vcard-color)"
            prepend-icon="mdi-download"
            :href="'/product/' + file.name"
            :download="file.name"
            rounded="lg"
            size="small"
          >
            下载
          </v-btn>
        </div>
      </div>

      <div v-if="files.length === 0" class="empty-state">
        <v-icon icon="mdi-folder-open-outline" size="48" class="mb-3"></v-icon>
        <p>暂无作品文件</p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Portfolio',
  props: {
    files: {
      type: Array,
      default: () => [],
    },
  },
};
</script>

<style scoped>
.portfolio-container {
  min-height: 200px;
}

.file-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 18px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(4px);
  transition: background 0.2s;
}

.file-item:hover {
  background: rgba(255, 255, 255, 0.12);
}

.file-icon {
  flex-shrink: 0;
  color: var(--leleo-vcard-color, #fff);
  opacity: 0.8;
}

.file-info {
  flex: 1;
  min-width: 0;
}

.file-name {
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--leleo-vcard-color, #fff);
  margin-bottom: 2px;
  word-break: break-all;
}

.file-meta {
  display: flex;
  gap: 12px;
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.5);
}

.file-size {
  flex-shrink: 0;
}

.file-actions {
  flex-shrink: 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  color: rgba(255, 255, 255, 0.45);
}

.empty-state p {
  margin-top: 8px;
  font-size: 0.95rem;
}
</style>
