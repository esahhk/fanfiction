import type { CharacterProfile, Chapter, CollectionId, Story } from '../types/story';

export type SearchResultKind = 'story' | 'member' | 'annex';

export interface SearchAnnexItem {
  id: string;
  title: string;
  subtitle: string;
  keywords: string;
  page:
    | 'maomao-singing'
    | 'akado-mc'
    | 'memos'
    | 'vault'
    | 'v8'
    | 'updates'
    | 'jinjian-maomao'
    | 'characters';
}

export interface SearchResultItem {
  id: string;
  kind: SearchResultKind;
  title: string;
  subtitle: string;
  snippet: string;
  score: number;
  collection?: CollectionId;
  storyId?: string;
  chapterId?: string;
  memberId?: string;
  page?: SearchAnnexItem['page'];
}

export interface SearchOptions {
  filter?: 'all' | SearchResultKind;
  limit?: number;
}

export const SEARCH_ANNEXES: SearchAnnexItem[] = [
  {
    id: 'annex-characters',
    title: '子供集成员录 · 全 18 组人物小馆入口',
    subtitle: '含每位群友独立互动房间',
    keywords: '成员 角色 档案 小馆 性格 阳角 阴角',
    page: 'characters',
  },
  {
    id: 'annex-maomao-singing',
    title: '猫猫歌房与 6:00 语音条存档',
    subtitle: '附 IMG_0471 原始截图与 4 段清唱合成试听',
    keywords: '猫猫 唱歌 语音 6:00 67 点歌 7秒 36秒 清唱',
    page: 'maomao-singing',
  },
  {
    id: 'annex-akado-mc',
    title: 'akado赤毒 的《子供宗》MC 修仙工坊',
    subtitle: '和平建造地图 · 67 级剑坪台阶 · 宗门抽签机',
    keywords: 'akado 赤毒 MC 修仙 和平 花房 67 台阶 抽签 拼豆',
    page: 'akado-mc',
  },
  {
    id: 'annex-memos',
    title: '血魔 / 亭林 / 遐想 备忘录原稿档案',
    subtitle: 'vivo 便签连环砰、小孩瓢虫雷迪pa、荣耀笔记《温馨小剧情》',
    keywords: '备忘录 截图 vivo 瓢虫雷迪 温馨小剧情 墓园 薯条',
    page: 'memos',
  },
  {
    id: 'annex-jinjian-maomao',
    title: '烬缄 × 猫猫 独立番外单页',
    subtitle: '独立链接单章，页面内无返回主站路径',
    keywords: '烬缄 猫猫 番外 同人 恋爱 铁电线杆',
    page: 'jinjian-maomao',
  },
  {
    id: 'annex-vault',
    title: '项目资料、全员 Skill 与 README 口令库',
    subtitle: '需输入口令进入 · 含 17 份角色 Skill 与修订报告',
    keywords: 'skill pjsk readme 资料库 密码 口令',
    page: 'vault',
  },
  {
    id: 'annex-v8',
    title: '90° 十字曲轴 V8 发动机三维展室',
    subtitle: 'Three.js 四冲程点火与动态爆炸图',
    keywords: 'v8 发动机 机械 三维 曲轴',
    page: 'v8',
  },
  {
    id: 'annex-updates',
    title: '更新记录与执笔手记',
    subtitle: '历次版本更新与作者每篇创作手记',
    keywords: '更新 日志 手记 作者',
    page: 'updates',
  },
];

function extractChapterSearchableText(chapter: Chapter): string {
  const parts: string[] = [chapter.title, chapter.subtitle ?? ''];
  for (const block of chapter.blocks) {
    if (block.type === 'prose' || block.type === 'note') {
      parts.push(block.text);
    } else if (block.type === 'chatlog') {
      parts.push(block.header);
      for (const line of block.lines) {
        parts.push(`${line.sender}：${line.text}`);
      }
    } else if (block.type === 'voice') {
      parts.push(`${block.sender}：${block.transcript}`);
    } else if (block.type === 'draft') {
      parts.push(block.header);
      for (const line of block.lines) {
        parts.push(line.text);
        if (line.comment) parts.push(line.comment);
      }
    } else if (block.type === 'poll') {
      parts.push(block.title);
      for (const opt of block.options) {
        parts.push(opt.label);
      }
    } else if (block.type === 'archive') {
      parts.push(block.title);
      for (const entry of block.entries) {
        parts.push(`${entry.label} ${entry.content}`);
      }
    }
  }
  return parts.join(' ');
}

export function buildExcerptAroundMatch(source: string, normalizedQuery: string, radius = 38): string {
  const clean = source.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const idx = clean.toLowerCase().indexOf(normalizedQuery);
  if (idx === -1) {
    return clean.length > radius * 2 ? `${clean.slice(0, radius * 2)}…` : clean;
  }
  const start = Math.max(0, idx - radius);
  const end = Math.min(clean.length, idx + normalizedQuery.length + radius);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < clean.length ? '…' : '';
  return `${prefix}${clean.slice(start, end)}${suffix}`;
}

export function splitHighlightSegments(
  text: string,
  query: string
): { text: string; match: boolean }[] {
  const trimmed = query.trim();
  if (!trimmed) return [{ text, match: false }];

  const lowerText = text.toLowerCase();
  const lowerQuery = trimmed.toLowerCase();
  const segments: { text: string; match: boolean }[] = [];

  let cursor = 0;
  let foundIdx = lowerText.indexOf(lowerQuery, cursor);
  while (foundIdx !== -1) {
    if (foundIdx > cursor) {
      segments.push({ text: text.slice(cursor, foundIdx), match: false });
    }
    segments.push({
      text: text.slice(foundIdx, foundIdx + trimmed.length),
      match: true,
    });
    cursor = foundIdx + trimmed.length;
    foundIdx = lowerText.indexOf(lowerQuery, cursor);
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), match: false });
  }
  return segments.length > 0 ? segments : [{ text, match: false }];
}

export function searchArchive(
  query: string,
  stories: Story[],
  characters: CharacterProfile[],
  options: SearchOptions = {}
): SearchResultItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  const filter = options.filter ?? 'all';
  const limit = options.limit ?? 32;
  const results: SearchResultItem[] = [];

  // 1. Search Members
  if (filter === 'all' || filter === 'member') {
    for (const member of characters) {
      const hay = `${member.name} ${member.role} ${member.gradeOrStage} ${member.temperamentTag} ${member.traits} ${member.details}`;
      const lowerHay = hay.toLowerCase();
      if (!lowerHay.includes(normalized)) continue;

      let score = 40;
      if (member.name.toLowerCase().includes(normalized)) score += 60;
      if (member.traits.toLowerCase().includes(normalized)) score += 25;

      results.push({
        id: `member-${member.id}`,
        kind: 'member',
        title: `${member.name} · 专属房间`,
        subtitle: `${member.role} · ${member.gradeOrStage} · ${member.temperamentTag}`,
        snippet: buildExcerptAroundMatch(`${member.traits} — ${member.details}`, normalized),
        score,
        memberId: member.id,
        page: 'characters',
      });
    }
  }

  // 2. Search Standalone Annexes
  if (filter === 'all' || filter === 'annex') {
    for (const annex of SEARCH_ANNEXES) {
      const hay = `${annex.title} ${annex.subtitle} ${annex.keywords}`.toLowerCase();
      if (!hay.includes(normalized)) continue;

      const score = annex.title.toLowerCase().includes(normalized) ? 85 : 55;
      results.push({
        id: annex.id,
        kind: 'annex',
        title: annex.title,
        subtitle: annex.subtitle,
        snippet: annex.subtitle,
        score,
        page: annex.page,
      });
    }
  }

  // 3. Search Stories & Chapters (returns best matching chapters)
  if (filter === 'all' || filter === 'story') {
    for (const story of stories) {
      const storyMetaHay = `${story.orderLabel} ${story.title} ${story.subtitle} ${story.summary} ${story.epigraph ?? ''}`;
      const storyTitleHit = story.title.toLowerCase().includes(normalized);
      const storyMetaHit = storyMetaHay.toLowerCase().includes(normalized);

      let matchedAnyChapter = false;

      for (const chapter of story.chapters) {
        const chapterText = extractChapterSearchableText(chapter);
        const chapterTitleHit = chapter.title.toLowerCase().includes(normalized);
        const chapterBodyHit = chapterText.toLowerCase().includes(normalized);

        if (!chapterTitleHit && !chapterBodyHit) continue;
        matchedAnyChapter = true;

        let score = 20;
        if (storyTitleHit) score += 50;
        if (chapterTitleHit) score += 45;

        const snippetSource = chapterBodyHit ? chapterText : storyMetaHay;
        results.push({
          id: `story-${story.id}-${chapter.id}`,
          kind: 'story',
          title: `《${story.title}》 · 第 ${chapter.indexLabel} 章 ${chapter.title}`,
          subtitle: `${story.collection === 'ai' ? '五个 AI 辑' : '子供集辑'} · ${story.orderLabel}`,
          snippet: buildExcerptAroundMatch(snippetSource, normalized),
          score,
          collection: story.collection,
          storyId: story.id,
          chapterId: chapter.id,
        });
      }

      if (!matchedAnyChapter && storyMetaHit && story.chapters[0]) {
        results.push({
          id: `story-${story.id}-${story.chapters[0].id}`,
          kind: 'story',
          title: `《${story.title}》`,
          subtitle: `${story.collection === 'ai' ? '五个 AI 辑' : '子供集辑'} · ${story.orderLabel}`,
          snippet: buildExcerptAroundMatch(story.summary, normalized),
          score: storyTitleHit ? 75 : 35,
          collection: story.collection,
          storyId: story.id,
          chapterId: story.chapters[0].id,
        });
      }
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit);
}
