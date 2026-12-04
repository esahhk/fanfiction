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

export interface SearchPersonOption {
  id: string;
  label: string;
  memberId?: string;
  isCore?: boolean;
  aliases: string[];
  pattern: RegExp;
}

export interface SearchResultItem {
  id: string;
  kind: SearchResultKind;
  title: string;
  subtitle: string;
  snippet: string;
  score: number;
  tags?: string[];
  matchedPeople?: string[];
  collection?: CollectionId;
  storyId?: string;
  chapterId?: string;
  memberId?: string;
  page?: SearchAnnexItem['page'];
}

export interface SearchOptions {
  filter?: 'all' | SearchResultKind;
  limit?: number;
  selectedPeople?: string[];
  selectedTags?: string[];
}

export const SEARCHABLE_PEOPLE: SearchPersonOption[] = [
  {
    id: 'tinglin',
    label: '亭林',
    memberId: 'tinglin',
    isCore: true,
    aliases: ['亭林', '林林'],
    pattern: /亭林|林林/,
  },
  {
    id: 'jinjian',
    label: '烬缄',
    memberId: 'jinjian',
    isCore: true,
    aliases: ['烬缄'],
    pattern: /烬缄/,
  },
  {
    id: 'maomao',
    label: '猫猫',
    memberId: 'maomao',
    isCore: true,
    aliases: ['猫猫', '头号猫猫', '本猫猫'],
    pattern: /猫猫|头号猫猫|本猫猫/,
  },
  {
    id: 'yangqi',
    label: '氧气',
    memberId: 'yangqi',
    isCore: true,
    aliases: ['氧气'],
    pattern: /氧气/,
  },
  {
    id: 'xuemo',
    label: '血魔（流萤）',
    memberId: 'xuemo',
    aliases: ['血魔', '流萤', '院长'],
    pattern: /血魔|流萤|院长/,
  },
  {
    id: 'xiaxiang',
    label: '遐想',
    memberId: 'xiaxiang',
    aliases: ['遐想'],
    pattern: /遐想/,
  },
  {
    id: 'winx',
    label: '调色盘winx',
    memberId: 'winx',
    aliases: ['调色盘', 'winx', '故事书'],
    pattern: /调色盘|winx|故事书/i,
  },
  {
    id: 'firefly',
    label: 'firefly',
    memberId: 'firefly',
    aliases: ['firefly'],
    pattern: /(?<![a-zA-Z])firefly(?![a-zA-Z])/i,
  },
  {
    id: 'akado',
    label: 'akado赤毒',
    memberId: 'akado',
    aliases: ['akado', '赤毒'],
    pattern: /akado|赤毒/i,
  },
  {
    id: 'bdcs',
    label: 'BDCS',
    memberId: 'bdcs',
    aliases: ['BDCS'],
    pattern: /(?<![a-zA-Z])bdcs(?![a-zA-Z])/i,
  },
  {
    id: 'yukki',
    label: 'yukki的bass',
    memberId: 'yukki',
    aliases: ['yukki', 'yukki的bass'],
    pattern: /yukki/i,
  },
  {
    id: 'furry',
    label: '当一次福瑞控吧',
    memberId: 'furry',
    aliases: ['当一次福瑞控吧', '福瑞控', '二老'],
    pattern: /福瑞控|二老/,
  },
  {
    id: 'dafen',
    label: '神秘低龄小孩',
    memberId: 'dafen',
    aliases: ['神秘低龄小孩', '大粪缠绕', '大粪', '奶屁小公主'],
    pattern: /神秘低龄小孩|大粪缠绕|大粪|奶屁小公主/,
  },
  {
    id: 'buxiangzaoqi',
    label: '不想早起',
    memberId: 'buxiangzaoqi',
    aliases: ['不想早起'],
    pattern: /不想早起/,
  },
  {
    id: 'pupupu',
    label: '噗噗噗',
    memberId: 'pupupu',
    aliases: ['噗噗噗'],
    pattern: /噗噗噗/,
  },
  {
    id: 'xin',
    label: '忻',
    memberId: 'xin',
    aliases: ['忻'],
    pattern: /(?<![真惊])忻/,
  },
  {
    id: 'yixiang',
    label: '臆响',
    memberId: 'yixiang',
    aliases: ['我是小姐姐臆响', '臆响'],
    pattern: /臆响/,
  },
  {
    id: 'qi',
    label: '祈',
    memberId: 'qi',
    aliases: ['祈'],
    pattern: /(?:^|[^祈])祈(?![祷愿求福安])/,
  },
  {
    id: 'yijin-mantianxing',
    label: '依劲×满天星',
    memberId: 'couples',
    aliases: ['依劲', '满天星'],
    pattern: /依劲|满天星/,
  },
  {
    id: 'hanhan-huimian',
    label: '菡菡×烩面',
    memberId: 'couples',
    aliases: ['菡菡', '烩面'],
    pattern: /菡菡|烩面/,
  },
  {
    id: 'meimo',
    label: '魅魔',
    memberId: 'couples',
    aliases: ['魅魔'],
    pattern: /魅魔/,
  },
  {
    id: 'for-seies',
    label: 'For Seies',
    memberId: 'couples',
    aliases: ['For Seies'],
    pattern: /For Seies/i,
  },
  {
    id: 'weimingmingqu',
    label: '未命名曲',
    memberId: 'couples',
    aliases: ['直到响奏那未命名曲', '未命名曲'],
    pattern: /未命名曲/,
  },
];

export const SEARCH_ANNEXES: SearchAnnexItem[] = [
  {
    id: 'annex-characters',
    title: '子供集成员录 · 全 19 组人物小馆与心理侧写',
    subtitle: '含每位群友独立互动房间与实证心理分析',
    keywords: '成员 角色 档案 小馆 性格 阳角 阴角 心理',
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
    subtitle: '需输入口令进入 · 含 18 份角色 Skill、心理剖析与修订报告',
    keywords: 'skill pjsk readme 资料库 密码 口令 心理',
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

export function extractAllTags(stories: Story[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const story of stories) {
    for (const tag of story.tags ?? []) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'zh-CN'));
}

function resolvePersonOption(token: string): SearchPersonOption {
  const clean = token.trim();
  const found = SEARCHABLE_PEOPLE.find(
    (p) => p.id === clean || p.label === clean || p.aliases.includes(clean)
  );
  if (found) return found;
  const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return {
    id: clean,
    label: clean,
    aliases: [clean],
    pattern: new RegExp(escaped, 'i'),
  };
}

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
  if (!normalizedQuery) {
    return clean.length > radius * 2 ? `${clean.slice(0, radius * 2)}…` : clean;
  }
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

function buildExcerptAroundPeople(source: string, people: SearchPersonOption[], radius = 40): string {
  const clean = source.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  let bestIdx = -1;
  for (const person of people) {
    const m = clean.match(person.pattern);
    if (m && typeof m.index === 'number') {
      bestIdx = m.index;
      break;
    }
  }
  if (bestIdx === -1) {
    return clean.length > radius * 2 ? `${clean.slice(0, radius * 2)}…` : clean;
  }
  const start = Math.max(0, bestIdx - radius);
  const end = Math.min(clean.length, bestIdx + radius);
  return `${start > 0 ? '…' : ''}${clean.slice(start, end)}${end < clean.length ? '…' : ''}`;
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
  const selectedPeople = (options.selectedPeople ?? []).map(resolvePersonOption);
  const selectedTags = (options.selectedTags ?? []).filter(Boolean);

  if (!normalized && selectedPeople.length === 0 && selectedTags.length === 0) {
    return [];
  }

  const filter = options.filter ?? 'all';
  const limit = options.limit ?? Number.POSITIVE_INFINITY;
  const results: SearchResultItem[] = [];

  // 1. Search Members (when no tag filter is active)
  if ((filter === 'all' || filter === 'member') && selectedTags.length === 0) {
    for (const member of characters) {
      const hay = `${member.name} ${member.role} ${member.gradeOrStage} ${member.temperamentTag} ${member.traits} ${member.psychology ?? ''} ${member.details}`;
      const lowerHay = hay.toLowerCase();

      if (normalized && !lowerHay.includes(normalized)) continue;
      if (selectedPeople.length > 0) {
        const allPeopleMatchMember = selectedPeople.every(
          (person) => person.memberId === member.id || person.pattern.test(hay)
        );
        if (!allPeopleMatchMember) continue;
      }

      let score = 40;
      if (normalized && member.name.toLowerCase().includes(normalized)) score += 60;
      if (normalized && member.traits.toLowerCase().includes(normalized)) score += 25;
      if (selectedPeople.some((p) => p.memberId === member.id)) score += 50;

      const snippetSource = `${member.traits} — ${member.details}`;
      results.push({
        id: `member-${member.id}`,
        kind: 'member',
        title: `${member.name} · 专属房间`,
        subtitle: `${member.role} · ${member.gradeOrStage} · ${member.temperamentTag}`,
        snippet: normalized
          ? buildExcerptAroundMatch(snippetSource, normalized)
          : buildExcerptAroundPeople(snippetSource, selectedPeople),
        score,
        memberId: member.id,
        page: 'characters',
      });
    }
  }

  // 2. Search Standalone Annexes (when only text query or matching keywords)
  if ((filter === 'all' || filter === 'annex') && selectedTags.length === 0 && selectedPeople.length <= 1) {
    for (const annex of SEARCH_ANNEXES) {
      const hay = `${annex.title} ${annex.subtitle} ${annex.keywords}`;
      const lowerHay = hay.toLowerCase();
      if (normalized && !lowerHay.includes(normalized)) continue;
      if (selectedPeople.length > 0 && !selectedPeople.every((p) => p.pattern.test(hay))) continue;

      const score = normalized && annex.title.toLowerCase().includes(normalized) ? 85 : 55;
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

  // 3. Search Stories & Chapters (returns uncapped distinct hits; enforces multi-person chapter AND + tag AND)
  if (filter === 'all' || filter === 'story') {
    for (const story of stories) {
      const storyTags = story.tags ?? [];
      if (selectedTags.length > 0 && !selectedTags.every((tag) => storyTags.includes(tag))) {
        continue;
      }

      const storyMetaHay = `${story.orderLabel} ${story.title} ${story.subtitle} ${story.summary} ${story.epigraph ?? ''} ${storyTags.join(' ')}`;
      const storyTitleHit = normalized ? story.title.toLowerCase().includes(normalized) : false;
      const storyMetaHit = normalized ? storyMetaHay.toLowerCase().includes(normalized) : false;

      // Pure tag browsing with no keyword and no selectedPeople: surface one concise story card per tagged story
      if (!normalized && selectedPeople.length === 0 && selectedTags.length > 0 && story.chapters[0]) {
        results.push({
          id: `story-${story.id}`,
          kind: 'story',
          title: `《${story.title}》`,
          subtitle: `${story.collection === 'ai' ? '五个 AI 辑' : '子供集辑'} · ${story.orderLabel} · ${story.chapters.length} 章`,
          snippet: story.summary,
          score: 70 + selectedTags.length * 10,
          tags: storyTags,
          collection: story.collection,
          storyId: story.id,
          chapterId: story.chapters[0].id,
        });
        continue;
      }

      let matchedAnyChapter = false;

      for (const chapter of story.chapters) {
        const chapterText = extractChapterSearchableText(chapter);
        const chapterTitleHit = normalized ? chapter.title.toLowerCase().includes(normalized) : true;
        const chapterBodyHit = normalized ? chapterText.toLowerCase().includes(normalized) : true;

        if (normalized && !chapterTitleHit && !chapterBodyHit) continue;

        if (selectedPeople.length > 0) {
          const allPeopleInChapter = selectedPeople.every((person) => person.pattern.test(chapterText));
          if (!allPeopleInChapter) continue;
        }

        matchedAnyChapter = true;

        let score = 20;
        if (storyTitleHit) score += 50;
        if (normalized && chapterTitleHit) score += 45;
        if (selectedPeople.length > 0) score += 30 + selectedPeople.length * 15;
        if (selectedTags.length > 0) score += selectedTags.length * 12;

        const snippetSource = normalized
          ? chapterBodyHit
            ? chapterText
            : storyMetaHay
          : chapterText;

        const matchedPeopleNames = selectedPeople.map((p) => p.label);

        results.push({
          id: `story-${story.id}-${chapter.id}`,
          kind: 'story',
          title: `《${story.title}》 · 第 ${chapter.indexLabel} 章 ${chapter.title}`,
          subtitle: `${story.collection === 'ai' ? '五个 AI 辑' : '子供集辑'} · ${story.orderLabel}${
            matchedPeopleNames.length > 1 ? ` · 共现：${matchedPeopleNames.join(' × ')}` : ''
          }`,
          snippet: normalized
            ? buildExcerptAroundMatch(snippetSource, normalized)
            : buildExcerptAroundPeople(snippetSource, selectedPeople),
          score,
          tags: storyTags,
          matchedPeople: matchedPeopleNames.length > 0 ? matchedPeopleNames : undefined,
          collection: story.collection,
          storyId: story.id,
          chapterId: chapter.id,
        });
      }

      if (!matchedAnyChapter && selectedPeople.length === 0 && storyMetaHit && story.chapters[0]) {
        results.push({
          id: `story-${story.id}-${story.chapters[0].id}`,
          kind: 'story',
          title: `《${story.title}》`,
          subtitle: `${story.collection === 'ai' ? '五个 AI 辑' : '子供集辑'} · ${story.orderLabel}`,
          snippet: buildExcerptAroundMatch(story.summary, normalized),
          score: storyTitleHit ? 75 : 35,
          tags: storyTags,
          collection: story.collection,
          storyId: story.id,
          chapterId: story.chapters[0].id,
        });
      }
    }
  }

  results.sort((a, b) => b.score - a.score);
  return Number.isFinite(limit) ? results.slice(0, limit) : results;
}
