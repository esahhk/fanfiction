import { ArrowRight, BookOpen, KeyRound, Search } from 'lucide-react';
import { useState } from 'react';
import { AI_STORIES } from '../data/aiStories';
import { KODOMOSHU_CHARACTERS, KODOMOSHU_STORIES } from '../data/kodomoshuStories';
import type { CollectionId } from '../types/story';
import { countStoryCharacters, estimateReadingMinutes } from '../utils/readerUtils';

interface PortalViewProps {
  isNightTheme: boolean;
  onSelectCollection: (collection: CollectionId, storyId?: string) => void;
  onOpenCharacters: () => void;
  onOpenMemberRoom: (memberId: string) => void;
  onOpenSearch: () => void;
  onOpenMaomaoSinging: () => void;
  onOpenAkadoMc: () => void;
  onOpenMemos: () => void;
  onOpenUpdates: () => void;
  onOpenV8: () => void;
  onOpenVault: () => void;
}

function PrintPlate({
  src,
  alt,
  caption,
  fallbackLabel,
  tone,
  isNightTheme,
}: {
  src: string;
  alt: string;
  caption: string;
  fallbackLabel: string;
  tone: 'cool' | 'warm';
  isNightTheme: boolean;
}) {
  const [failed, setFailed] = useState(false);

  const frameBorder = isNightTheme ? 'border-[#2D2A24]' : 'border-[#CFC7B8]';
  const captionColor = isNightTheme ? 'text-[#8C867B]' : 'text-[#716B61]';

  return (
    <figure>
      <div className={`border p-1.5 ${frameBorder}`}>
        {failed ? (
          <div
            className={`flex aspect-[16/9] w-full flex-col items-center justify-center p-6 text-center ${
              tone === 'cool'
                ? 'bg-[#EAEFF4] text-[#2B4C7E] dark:bg-[#1E222B] dark:text-[#8FB0E0]'
                : 'bg-[#ECE5D8] text-[#5C496E] dark:bg-[#211E25] dark:text-[#C5B39E]'
            }`}
          >
            <BookOpen className="h-6 w-6 opacity-70" aria-hidden="true" />
            <span className="mt-2 font-editorial text-sm">{fallbackLabel}</span>
          </div>
        ) : (
          <div className="aspect-[16/9] w-full overflow-hidden bg-stone-200 dark:bg-stone-900">
            <img
              src={src}
              alt={alt}
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.015]"
            />
          </div>
        )}
      </div>
      <figcaption className={`mt-2 font-code text-[11px] tracking-wide ${captionColor}`}>
        {caption}
      </figcaption>
    </figure>
  );
}

export function PortalView({
  isNightTheme,
  onSelectCollection,
  onOpenCharacters,
  onOpenMemberRoom,
  onOpenSearch,
  onOpenMaomaoSinging,
  onOpenAkadoMc,
  onOpenMemos,
  onOpenUpdates,
  onOpenV8,
  onOpenVault,
}: PortalViewProps) {
  const aiTotalChars = AI_STORIES.reduce((sum, s) => sum + countStoryCharacters(s), 0);
  const kodoTotalChars = KODOMOSHU_STORIES.reduce((sum, s) => sum + countStoryCharacters(s), 0);

  const featuredKodoStories = [
    KODOMOSHU_STORIES[0],
    KODOMOSHU_STORIES[9],
    KODOMOSHU_STORIES[22],
    KODOMOSHU_STORIES[23],
    KODOMOSHU_STORIES[KODOMOSHU_STORIES.length - 2],
    KODOMOSHU_STORIES[KODOMOSHU_STORIES.length - 1],
  ].filter(Boolean);

  const pageBg = isNightTheme ? 'bg-[#141311] text-[#E4DFD5]' : 'bg-[#F4EFE6] text-[#1D1B18]';
  const ruleColor = isNightTheme ? 'border-[#2D2A25]' : 'border-[#D5CCB9]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const warmAccent = isNightTheme ? 'text-[#C88E83]' : 'text-[#8F3D38]';
  const coolAccent = isNightTheme ? 'text-[#8AAAE0]' : 'text-[#2B4C7E]';

  return (
    <main className={`min-h-[calc(100vh-3.5rem)] overflow-x-hidden transition-colors duration-200 ${pageBg}`}>
      <div className="mx-auto max-w-6xl px-4 pt-7 pb-28 sm:px-6 lg:px-8 lg:pt-10">
        {/* Print Broadsheet Masthead */}
        <header className={`border-b-2 pb-5 ${ruleColor}`}>
          <div className={`flex flex-wrap items-center justify-between gap-2 text-xs ${muted}`}>
            <span>2026 夏末至寒冬 · 半年合刊</span>
            <span className="font-code tabular-nums">
              全 {AI_STORIES.length + KODOMOSHU_STORIES.length} 篇 · 约 {((aiTotalChars + kodoTotalChars) / 1000).toFixed(1)}k 字
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1
                className="font-editorial text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[42px]"
                style={{ textWrap: 'balance' }}
              >
                今晚翻开哪一辑
              </h1>
              <p className={`mt-2.5 text-[14px] leading-relaxed ${muted}`}>
                左边是城西夜间文稿复核室五个模型的日常短记；右边是「子供集」{KODOMOSHU_CHARACTERS.length} 组群友与小情侣从盛夏建群到冬末跨年的 {KODOMOSHU_STORIES.length} 篇长篇。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 shrink-0">
              <button
                type="button"
                onClick={onOpenSearch}
                className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors hover:bg-current/5 ${ruleColor}`}
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>检索全站 · 章节 / 群友小馆</span>
              </button>
              <button
                type="button"
                onClick={onOpenVault}
                className={`inline-flex items-center gap-1.5 border-b border-current/40 pb-1 text-xs font-medium cursor-pointer transition-colors hover:border-current ${muted}`}
              >
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                <span>项目资料与 Skill 库</span>
              </button>
              <a
                href="/?page=jinjian-maomao"
                className={`inline-flex items-center gap-1 border-b border-current/40 pb-1 text-xs font-medium transition-colors hover:border-current ${muted}`}
                title="独立番外单页，进入后页面内无返回主站链接"
              >
                <span>烬缄 × 猫猫 独立番外</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onOpenUpdates}
                className={`inline-flex items-center gap-1.5 border-b border-current/40 pb-1 text-xs font-medium cursor-pointer transition-colors hover:border-current ${warmAccent}`}
              >
                <span>更新记录与编后手记</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        {/* Balanced Two-Column Broadsheet Hero Spread */}
        <section
          aria-label="双辑主打封面"
          className="mt-7 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-0"
        >
          {/* Left Column: 5 AI Monograph */}
          <article className={`group flex flex-col justify-between lg:border-r lg:pr-10 ${ruleColor}`}>
            <div>
              <div className={`flex items-center justify-between gap-2 text-xs ${muted}`}>
                <span className={`font-medium ${coolAccent}`}>第一辑 · 档案室夜班笔记</span>
                <span className="font-code tabular-nums">
                  {AI_STORIES.length} 篇中篇 · {(aiTotalChars / 1000).toFixed(1)}k 字
                </span>
              </div>

              <h2 className="mt-2 font-editorial text-2xl font-semibold tracking-tight sm:text-3xl">
                硅基与余温
              </h2>

              <div className="mt-3.5">
                <PrintPlate
                  src="/src/assets/images/cover_ai_monograph_1795929472400.jpg"
                  alt="冷调石桌上的陶瓷咖啡杯与牛皮纸稿件"
                  caption={`图版一 / 第七市政夜间文稿复核室桌面（约 ${estimateReadingMinutes(aiTotalChars)} 分钟通读）`}
                  fallbackLabel="硅基与余温"
                  tone="cool"
                  isNightTheme={isNightTheme}
                />
              </div>

              <p className={`mt-3.5 text-sm leading-[1.75] ${muted}`}>
                ChatGPT、Claude、Gemini、DeepSeek 与 Grok 轮值夜间校对。没有毁天灭地的科幻危机，只有缺页的水泵维修日志、断网跨年夜的残局、回南天里的食堂菜谱，还有一箱无人认领的夜班电台旧信。
              </p>

              <div className={`mt-4 border-t ${ruleColor}`}>
                {AI_STORIES.map((story) => (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => onSelectCollection('ai', story.id)}
                    className={`flex w-full items-baseline justify-between gap-3 border-b py-2.5 text-left text-sm cursor-pointer transition-colors ${ruleColor} ${
                      isNightTheme ? 'hover:text-[#8AAAE0]' : 'hover:text-[#2B4C7E]'
                    }`}
                  >
                    <span className="truncate">
                      <span className={`font-code text-xs mr-2 ${muted}`}>{story.orderLabel}</span>
                      <span className="font-medium">{story.title}</span>
                    </span>
                    <span className={`font-code text-[11px] shrink-0 tabular-nums ${muted}`}>
                      {story.chapters.length} 章
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <button
                type="button"
                onClick={() => onSelectCollection('ai')}
                className={`inline-flex items-center gap-2 rounded-[2px] px-5 py-2.5 text-xs font-medium cursor-pointer transition-colors ${
                  isNightTheme
                    ? 'bg-[#2B4C7E] text-white hover:bg-[#365D98]'
                    : 'bg-[#1D1B18] text-[#F4EFE6] hover:bg-[#2B4C7E]'
                }`}
              >
                <span>进入五个 AI 同人辑</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Right Column: 子供集 Hero Balanced With Left */}
          <article className="group flex flex-col justify-between lg:pl-10">
            <div>
              <div className={`flex items-center justify-between gap-2 text-xs ${muted}`}>
                <span className={`font-medium ${warmAccent}`}>第二辑 · 深夜群聊手记</span>
                <span className="font-code tabular-nums">
                  {KODOMOSHU_STORIES.length} 篇长篇 · {(kodoTotalChars / 1000).toFixed(1)}k 字
                </span>
              </div>

              <h2 className="mt-2 font-editorial text-2xl font-semibold tracking-tight sm:text-3xl">
                二十五时未读
              </h2>

              <div className="mt-3.5">
                <PrintPlate
                  src="/src/assets/images/cover_kodomoshu_notebook_1795929472830.jpg"
                  alt="深夜雨窗前的台灯、摊开的笔记本、热茶与有线耳机"
                  caption={`图版二 / 书桌台灯、草稿本与有线耳机（全辑约 ${estimateReadingMinutes(kodoTotalChars)} 分钟）`}
                  fallbackLabel="二十五时未读"
                  tone="warm"
                  isNightTheme={isNightTheme}
                />
              </div>

              <p className={`mt-3.5 text-sm leading-[1.75] ${muted}`}>
                流萤（血魔/院长）、猫猫、烬缄、亭林、yukki的bass、akado赤毒、firefly、忻、臆响与小情侣们——只在 QQ 群与语音频道碰面的老熟人。从今年夏天建群打 25 时协力、备用机偷喝果酒与红石花房，一路写到冬末跨年与凌晨长夜的一排灯。
              </p>

              <div className={`mt-4 border-t ${ruleColor}`}>
                {featuredKodoStories.map((story) => (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => onSelectCollection('kodomoshu', story.id)}
                    className={`flex w-full items-baseline justify-between gap-3 border-b py-2.5 text-left text-sm cursor-pointer transition-colors ${ruleColor} ${
                      isNightTheme ? 'hover:text-[#D4A79E]' : 'hover:text-[#8F3D38]'
                    }`}
                  >
                    <span className="truncate">
                      <span className={`font-code text-xs mr-2 ${muted}`}>{story.orderLabel}</span>
                      <span className="font-medium">{story.title}</span>
                    </span>
                    <span className={`font-code text-[11px] shrink-0 tabular-nums ${muted}`}>
                      {story.chapters.length} 章
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectCollection('kodomoshu')}
                className={`inline-flex items-center gap-2 rounded-[2px] px-5 py-2.5 text-xs font-medium cursor-pointer transition-colors ${
                  isNightTheme
                    ? 'bg-[#C88E83] text-[#141311] hover:bg-[#D9A79D]'
                    : 'bg-[#8F3D38] text-[#F4EFE6] hover:bg-[#732F2B]'
                }`}
              >
                <span>进入子供集同人辑</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenCharacters}
                className={`rounded-[2px] border px-4 py-2.5 text-xs font-medium cursor-pointer transition-colors ${
                  isNightTheme
                    ? 'border-[#3A352E] text-[#E4DFD5] hover:bg-white/5'
                    : 'border-[#C6BCA9] text-[#1D1B18] hover:bg-black/5'
                }`}
              >
                翻看全群 {KODOMOSHU_CHARACTERS.length} 组档案
              </button>
            </div>
          </article>
        </section>

        {/* Full-Width Kodomoshu Broadsheet Ledger */}
        <section
          aria-label={`子供集全部 ${KODOMOSHU_STORIES.length} 篇长篇目录`}
          className={`mt-14 border-t-2 pt-8 ${ruleColor}`}
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
            <div>
              <p className={`text-xs ${muted}`}>
                长篇壹 — 长篇叁拾
              </p>
              <h2 className="mt-1 font-editorial text-xl font-semibold sm:text-2xl">
                子供集全辑篇目总览
              </h2>
            </div>
            <p className={`font-code text-xs tabular-nums ${muted}`}>
              全 {KODOMOSHU_STORIES.length} 篇长篇 · 单篇均逾五千字
            </p>
          </div>

          <div className={`mt-5 border-t ${ruleColor} grid grid-cols-1 md:grid-cols-2 md:gap-x-10`}>
            {KODOMOSHU_STORIES.map((story) => {
              const chars = countStoryCharacters(story);
              return (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => onSelectCollection('kodomoshu', story.id)}
                  className={`flex w-full items-baseline justify-between gap-3 border-b py-3 text-left text-sm cursor-pointer transition-colors ${ruleColor} ${
                    isNightTheme ? 'hover:text-[#D4A79E]' : 'hover:text-[#8F3D38]'
                  }`}
                >
                  <span className="min-w-0 truncate">
                    <span className={`font-code text-xs mr-2.5 ${muted}`}>{story.orderLabel}</span>
                    <span className="font-medium">{story.title}</span>
                  </span>
                  <span className={`font-code text-[11px] shrink-0 tabular-nums ${muted}`}>
                    {(chars / 1000).toFixed(1)}k · {story.chapters.length}章
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Three Special Exhibits Strip */}
        <section
          aria-label="子供集特别专栏"
          className={`mt-14 border-t-2 pt-7 grid grid-cols-1 gap-8 md:grid-cols-3 ${ruleColor}`}
        >
          <article className={`md:border-r md:pr-6 flex flex-col justify-between ${ruleColor}`}>
            <div>
              <p className={`font-code text-[11px] ${muted}`}>
                别册 01 · 语音实录
              </p>
              <h2 className="mt-1.5 font-editorial text-lg font-semibold">
                猫猫歌房与 6:00 语音条
              </h2>
              <p className={`mt-2 text-xs leading-[1.8] ${muted}`}>
                附头号猫猫清晨六点发进群的 7″ 与 36″ 原始 QQ 语音条截图，可试听清唱旋律与备用机夜间吐槽记录。
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenMaomaoSinging}
              className={`mt-4 inline-flex items-center gap-1.5 self-start border-b border-current/40 pb-0.5 text-xs font-medium cursor-pointer hover:border-current ${warmAccent}`}
            >
              <span>去听猫猫唱歌</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </article>

          <article className={`md:border-r md:pr-6 flex flex-col justify-between ${ruleColor}`}>
            <div>
              <p className={`font-code text-[11px] ${muted}`}>
                别册 02 · 方块山门
              </p>
              <h2 className="mt-1.5 font-editorial text-lg font-semibold">
                akado赤毒 的 MC 修仙宗门
              </h2>
              <p className={`mt-2 text-xs leading-[1.8] ${muted}`}>
                和平建筑党把修仙模组玩成大伙儿的冬季度假村：交互式《子供宗》山门建筑施工图、67 级剑坪台阶与每日抽签机。
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAkadoMc}
              className={`mt-4 inline-flex items-center gap-1.5 self-start border-b border-current/40 pb-0.5 text-xs font-medium cursor-pointer hover:border-current ${warmAccent}`}
            >
              <span>进山逛逛建筑</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </article>

          <article className="flex flex-col justify-between">
            <div>
              <p className={`font-code text-[11px] ${muted}`}>
                别册 03 · 手机便签
              </p>
              <h2 className="mt-1.5 font-editorial text-lg font-semibold">
                血魔 / 亭林 / 遐想 备忘录原稿
              </h2>
              <p className={`mt-2 text-xs leading-[1.8] ${muted}`}>
                原图对照：二十八行连环“砰” vivo 便签、十点二十《小孩瓢虫雷迪pa》情绪怪兽刀，以及《温馨小剧情 🫰》。
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenMemos}
              className={`mt-4 inline-flex items-center gap-1.5 self-start border-b border-current/40 pb-0.5 text-xs font-medium cursor-pointer hover:border-current ${warmAccent}`}
            >
              <span>翻看三人备忘录</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </article>
        </section>

        {/* Nineteen Unique Member Interactive Spaces Strip */}
        <section
          aria-label="全群十九间成员专属小馆"
          className={`mt-14 border-t-2 pt-8 ${ruleColor}`}
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
            <div>
              <p className={`text-xs ${muted}`}>
                一房一癖 · 全部 {KODOMOSHU_CHARACTERS.length} 组可推门互动空间
              </p>
              <h2 className="mt-1 font-editorial text-xl font-semibold sm:text-2xl">
                推门进成员专属小馆
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenCharacters}
              className={`inline-flex items-center gap-1.5 self-start text-xs font-medium underline underline-offset-4 cursor-pointer ${warmAccent}`}
            >
              <span>查看详版成员录</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {KODOMOSHU_CHARACTERS.map((member, idx) => (
              <button
                key={member.id}
                type="button"
                onClick={() => onOpenMemberRoom(member.id)}
                className={`group rounded-[2px] border p-3 text-left cursor-pointer transition-colors hover:bg-current/[0.04] ${ruleColor}`}
              >
                <p className={`font-code text-[10px] tabular-nums ${muted}`}>
                  No. {String(idx + 1).padStart(2, '0')} · {member.temperamentTag}
                </p>
                <p className="mt-1 font-editorial text-sm font-semibold truncate group-hover:underline underline-offset-4">
                  {member.name}
                </p>
                <p className={`mt-1 text-[11px] truncate ${muted}`}>{member.traits}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Bottom Balanced Two-Column Archive & Appendix Strip */}
        <footer
          aria-label="项目资料入口与机械附录"
          className={`mt-12 border-t pt-7 grid grid-cols-1 gap-8 md:grid-cols-2 ${ruleColor}`}
        >
          <div className={`md:border-r md:pr-8 flex flex-col justify-between gap-4 ${ruleColor}`}>
            <div className="space-y-1.5">
              <p className={`font-code text-[11px] ${muted}`}>
                底层档案 · 需口令进入
              </p>
              <h2 className="font-editorial text-lg font-semibold">
                项目资料、创作 Skill 与 README 文档库
              </h2>
              <p className={`text-xs leading-[1.8] ${muted}`}>
                包含 <code className="font-code">ThreefriendsREADME.md</code>、全群 18 份人物 Skill 与语料分析、<code className="font-code">SKILL.md</code> 创作规则及长篇修订对照稿（入口已设明文口令验证）。
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenVault}
              className={`inline-flex items-center gap-2 self-start rounded-[2px] border px-4 py-2 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                isNightTheme
                  ? 'border-[#3A352E] text-[#E4DFD5] hover:bg-white/5'
                  : 'border-[#B8B0A0] text-[#1D1B18] hover:bg-black/5'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>输入口令进入资料库</span>
            </button>
          </div>

          <div className="flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <p className={`font-code text-[11px] ${muted}`}>
                机械附录 · 三维模型
              </p>
              <h2 className="font-editorial text-lg font-semibold">
                90° 十字曲轴 V8 发动机三维运行爆炸图
              </h2>
              <p className={`text-xs leading-[1.8] ${muted}`}>
                实时滑块曲柄运动 · 透视缸体观察 1-8-4-3-6-5-7-2 四冲程点火 · 运转中动态爆炸拆解与声浪合成。
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenV8}
              className={`inline-flex items-center gap-2 self-start rounded-[2px] border px-4 py-2 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                isNightTheme
                  ? 'border-[#3A3E4A] text-[#E4E7EE] hover:bg-white/5'
                  : 'border-[#B8B0A0] text-[#1D1B18] hover:bg-black/5'
              }`}
            >
              <span>前往 V8 发动机页面</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </footer>
      </div>
    </main>
  );
}
