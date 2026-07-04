<template>
  <div class="experience-container">
    <!-- 个人简介卡片 -->
    <div class="intro-card">
      <div class="intro-name">雷正豪</div>
      <div class="intro-bio">
        🎓 北师大大三在读 · 教育技术学<br>
        🥋 跆拳道黑带 · 首都高校比赛获奖选手<br>
        🎮 游戏爱好者 · 3D建模玩家 · 半个程序员
      </div>
    </div>

    <v-divider class="my-4"></v-divider>

    <!-- 时间线 -->
    <div class="timeline">
      <div
        v-for="(item, index) in timelineItems"
        :key="index"
        class="timeline-item"
        :class="{ 'timeline-left': index % 2 === 0, 'timeline-right': index % 2 !== 0 }"
      >
        <div class="timeline-dot">
          <v-icon :icon="item.icon" size="18"></v-icon>
        </div>
        <div class="timeline-card">
          <div class="timeline-tag">{{ item.tag }}</div>
          <div class="timeline-title">{{ item.title }}</div>
          <div class="timeline-subtitle">{{ item.subtitle }}</div>
          <div class="timeline-desc">{{ item.desc }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Experience',
  data() {
    return {
      timelineItems: [
        {
          icon: 'mdi-school',
          tag: '2023.09 - 2027.06',
          title: '北京师范大学',
          subtitle: '教育技术学 · 本科',
          desc: '学的挺杂的，编程、多媒体设计、教育心理、VR/AR 都碰过。最喜欢的是 Python 和 Blender，没事就捏捏模型、写写代码。',
        },
        {
          icon: 'mdi-account-group',
          tag: '2025.06 - 2026.06',
          title: '京师跆拳道协会 · 副社长',
          subtitle: '带训练 · 做海报 · 搞活动',
          desc: '每周两次带社团成员训练，从白带到红黑带都有教过。还帮社团设计了招新海报和易拉宝，算是一点小小的设计贡献。',
        },
        {
          icon: 'mdi-medal',
          tag: '2024 - 2025',
          title: '首都高校跆拳道比赛',
          subtitle: '乙组 58kg · 第三名 & 第五名',
          desc: '20届拿了第三🥉，21届拿了第五。虽然没拿冠但站上领奖台的感觉真的很爽，也算是给训练一个交代了。',
        },
        {
          icon: 'mdi-briefcase',
          tag: '2025.12 - 2026.01',
          title: '北师大互联网教育智能技术国家工程研究中心',
          subtitle: '实习助理',
          desc: '主要负责公众号后台和 SEED 平台的用户支持，每天和各种用户问题打交道。最有成就感的是某次系统白屏故障，2 小时内定位问题、出方案、写公告一条龙搞定。',
        },
        {
          icon: 'mdi-human-greeting',
          tag: '2024.10 - 2026.02',
          title: '京华武道 · 跆拳道助教',
          subtitle: '带娃训练 · 辅助教学',
          desc: '从学员到助教的身份转变挺有意思的。帮主教老师备课、纠正学员动作、维持课堂秩序，顺便自己也把品势和腿法练得更规范了。',
        },
        {
          icon: 'mdi-cube-scan',
          tag: '2026.04 - 2026.06',
          title: '京师海码 · 3D打印科创教师',
          subtitle: '教小学生玩 Tinkercad',
          desc: '带小学生入门 3D 建模，从基础操作到创意设计，看着他们从一脸懵到能自己设计出小作品，还挺有成就感的。最后还能把模型打印出来带回家！',
        },
        {
          icon: 'mdi-clipboard-text',
          tag: '2023.12 - 2024.03',
          title: '大学生教育国情调查 · 组长',
          subtitle: '入户调研 · 优秀调查员',
          desc: '寒假跑到资源县做了 11 户教师入户访谈，聊教师待遇、数字素养、政策执行这些话题。虽然累但挺有意义的，最后还评了优秀调查员。',
        },
        {
          icon: 'mdi-trophy',
          tag: '2025',
          title: '校运会男子体能 · 小组第一',
          subtitle: '平时没白练 💪',
          desc: '健身和跆拳道练出来的体能底子，在运动会上小小地证明了一下自己。',
        },
      ],
    };
  },
};
</script>

<style scoped>
.experience-container {
  max-height: 65vh;
  overflow-y: auto;
  padding-right: 4px;
}

.intro-card {
  text-align: center;
  padding: 16px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(4px);
}

.intro-name {
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--leleo-vcard-color, #fff);
  margin-bottom: 10px;
}

.intro-bio {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.8;
}

/* 时间线 */
.timeline {
  position: relative;
  padding: 8px 0;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 32px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 1px;
}

.timeline-item {
  position: relative;
  padding-left: 64px;
  margin-bottom: 20px;
}

.timeline-dot {
  position: absolute;
  left: 22px;
  top: 8px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--leleo-vcard-color, #fff);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #333;
  z-index: 1;
}

.timeline-card {
  padding: 14px 18px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(4px);
  transition: background 0.2s;
}

.timeline-card:hover {
  background: rgba(255, 255, 255, 0.1);
}

.timeline-tag {
  font-size: 0.72rem;
  color: rgba(255, 255, 255, 0.4);
  margin-bottom: 4px;
  font-weight: 500;
}

.timeline-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--leleo-vcard-color, #fff);
}

.timeline-subtitle {
  font-size: 0.82rem;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 2px;
  margin-bottom: 8px;
}

.timeline-desc {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.6;
}

/* 滚动条 */
.experience-container::-webkit-scrollbar {
  width: 5px;
}
.experience-container::-webkit-scrollbar-track {
  background: transparent;
}
.experience-container::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}
</style>
