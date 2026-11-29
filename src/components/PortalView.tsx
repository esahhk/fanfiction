import { ArrowRight, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { AI_STORIES } from '../data/aiStories';
import { KODOMOSHU_STORIES } from '../data/kodomoshuStories';
import type { CollectionId } from '../types/story';
import { countStoryCharacters, estimateReadingMinutes } from '../utils/readerUtils';

interface PortalViewProps {
  isNightTheme: boolean;
  onSelectCollection: (collection: CollectionId, storyId?: string) => void;
  onOpenCharacters: () => void;
  onOpenMaomaoSinging: () => void;
  onOpenAkadoMc: () => void;
  onOpenMemos: () => void;
  onOpenUpdates: () => void;
  onOpenV8: () => void;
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
            className={`flex aspect-[4/3] w-full flex-col items-center justify-center p-6 text-center ${
              tone === 'cool'
                ? 'bg-[#EAEFF4] text-[#2B4C7E] dark:bg-[#1E222B] dark:text-[#8FB0E0]'
                : 'bg-[#ECE5D8] text-[#5C496E] dark:bg-[#211E25] dark:text-[#C5B39E]'
            }`}
          >
            <BookOpen className="h-6 w-6 opacity-70" aria-hidden="true" />
            <span className="mt-2 font-editorial text-sm">{fallbackLabel}</span>
          </div>
        ) : (
          <div className="aspect-[4/3] w-full overflow-hidden bg-stone-200 dark:bg-stone-900">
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
  onOpenMaomaoSinging,
  onOpenAkadoMc,
  onOpenMemos,
  onOpenUpdates,
  onOpenV8,
}: PortalViewProps) {
  const aiTotalChars = AI_STORIES.reduce((sum, s) => sum + countStoryCharacters(s), 0);
  const kodoTotalChars = KODOMOSHU_STORIES.reduce((sum, s) => sum + countStoryCharacters(s), 0);

  const pageBg = isNightTheme ? 'bg-[#141311] text-[#E4DFD5]' : 'bg-[#F4EFE6] text-[#1D1B18]';
  const ruleColor = isNightTheme ? 'border-[#2D2A25]' : 'border-[#D5CCB9]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const warmAccent = isNightTheme ? 'text-[#C88E83]' : 'text-[#8F3D38]';
  const coolAccent = isNightTheme ? 'text-[#8AAAE0]' : 'text-[#2B4C7E]';

  return (
    <main className={`min-h-[calc(100vh-3.5rem)] transition-colors duration-200 ${pageBg}`}>
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-24 sm:px-6 lg:px-8 lg:pt-14">
        {/* Print Newspaper / Zine Masthead */}
        <header className={`border-b-2 pb-7 ${ruleColor}`}>
          <div className={`flex flex-wrap items-center justify-between gap-2 font-code text-[11px] tracking-widest uppercase ${muted}`}>
            <span>夜航文库 · 2026 夏至冬合刊</span>
            <span>双辑同人小说阅读室 · 配乐循环版</span>
          </div>

          <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1
                className="font-editorial text-4xl font-semibold tracking-tight sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                今晚翻开哪一辑
              </h1>
              <p className={`mt-3 text-[15px] leading-relaxed ${muted}`}>
                左页是城西夜班文稿复核室里五个语言模型的冷调故事；右页是「子供集」十五个朋友从今年盛夏建群到入冬初雪的半年长篇日常。
              </p>
            </div>

            <div className="shrink-0">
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

        {/* Asymmetric Broadsheet Spread (No Card Boxes, Hairline Divided) */}
        <section
          aria-label="双辑正文索引"
          className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[5fr_7fr] lg:gap-0"
        >
          {/* Left Column: 5 AI Monograph */}
          <article className={`group flex flex-col justify-between lg:border-r lg:pr-10 ${ruleColor}`}>
            <div>
              <div className={`flex items-center justify-between text-xs ${muted}`}>
                <span className={`font-medium tracking-wider ${coolAccent}`}>第一辑 · 档案室冷调版式</span>
                <span className="font-code tabular-nums">
                  {AI_STORIES.length} 篇中篇 · {(aiTotalChars / 1000).toFixed(1)}k 字
                </span>
              </div>

              <h2 className="mt-2.5 font-editorial text-2xl font-semibold tracking-tight sm:text-3xl">
                硅基与余温
              </h2>

              <div className="mt-5">
                <PrintPlate
                  src="/src/assets/images/cover_ai_monograph_1795929472400.jpg"
                  alt="冷调石桌上的陶瓷咖啡杯与牛皮纸稿件"
                  caption={`图版 01 / 第七市政夜间文稿复核室桌面（约 ${estimateReadingMinutes(aiTotalChars)} 分钟通读）`}
                  fallbackLabel="硅基与余温"
                  tone="cool"
                  isNightTheme={isNightTheme}
                />
              </div>

              <p className={`mt-5 text-sm leading-[1.8] ${muted}`}>
                ChatGPT、Claude、Gemini、DeepSeek 与 Grok 轮值夜间校对。没有毁天灭地的科幻危机，只有缺页的水泵维修日志、断网跨年夜的残局、回南天里的食堂菜谱，还有一箱无人认领的夜班电台旧信。
              </p>

              {/* Dotted/Hairline Index Rows */}
              <div className={`mt-6 border-t ${ruleColor}`}>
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

            <div className="mt-7">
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

          {/* Right Column: 子供集 (Typography-First Inverted Rhythm) */}
          <article className="group flex flex-col justify-between lg:pl-10">
            <div>
              <div className={`flex items-center justify-between text-xs ${muted}`}>
                <span className={`font-medium tracking-wider ${warmAccent}`}>第二辑 · 深夜纸本手记</span>
                <span className="font-code tabular-nums">
                  {KODOMOSHU_STORIES.length} 篇长篇 · {(kodoTotalChars / 1000).toFixed(1)}k 字 ·{' '}
                  {estimateReadingMinutes(kodoTotalChars)} 分钟
                </span>
              </div>

              <h2 className="mt-2.5 font-editorial text-3xl font-semibold tracking-tight sm:text-4xl">
                二十五时未读
              </h2>

              <p className={`mt-3 text-sm leading-[1.85] ${muted}`}>
                血魔、猫猫、烬缄、亭林、院长、yukki的bass、akado赤毒等十五位因为 25 时同人聚在 QQ 群「子供集」里的家伙。从今年夏天刚建群时一起熬夜改稿、MC 修仙宗门搭花房、冰镇气泡水与西瓜合唱，一直走到初冬落霜与“67”刷屏，共 {KODOMOSHU_STORIES.length} 篇长篇群像日常。
              </p>

              {/* 2-Column Editorial Table of Contents */}
              <div className={`mt-6 border-t ${ruleColor}`}>
                <div className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-8">
                  {KODOMOSHU_STORIES.map((story) => (
                    <button
                      key={story.id}
                      type="button"
                      onClick={() => onSelectCollection('kodomoshu', story.id)}
                      className={`flex w-full items-baseline justify-between gap-2 border-b py-2.5 text-left text-[13.5px] cursor-pointer transition-colors ${ruleColor} ${
                        isNightTheme ? 'hover:text-[#D4A79E]' : 'hover:text-[#8F3D38]'
                      }`}
                    >
                      <span className="truncate">
                        <span className={`font-code text-[11px] mr-2 ${muted}`}>{story.orderLabel}</span>
                        <span className="font-medium">{story.title}</span>
                      </span>
                      <span className={`font-code text-[11px] shrink-0 tabular-nums ${muted}`}>
                        {story.chapters.length}章
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Supporting Print Plate Below the TOC */}
              <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-[1.2fr_1fr] items-end">
                <PrintPlate
                  src="/src/assets/images/cover_kodomoshu_notebook_1795929472830.jpg"
                  alt="深夜雨窗前的台灯、摊开的笔记本、热茶与有线耳机"
                  caption="图版 02 / 书桌台灯、草稿本与缠了两圈胶带的有线耳机"
                  fallbackLabel="二十五时未读"
                  tone="warm"
                  isNightTheme={isNightTheme}
                />

                <div className={`pb-6 text-xs leading-relaxed ${muted}`}>
                  <p className="font-editorial text-sm italic text-current opacity-85">
                    “刚建群才半年，大家已经各自往文档里塞进了好几箱闲话。”
                  </p>
                  <p className="mt-2">
                    含群聊记录、语音清唱片段、红字改稿痕、群投票条与备忘录清单等多种文本形态。
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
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
                翻看十五位成员录
              </button>
            </div>
          </article>
        </section>

        {/* Three Special Exhibits Strip */}
        <section
          aria-label="子供集特别专栏"
          className={`mt-14 border-t-2 pt-7 grid grid-cols-1 gap-8 md:grid-cols-3 ${ruleColor}`}
        >
          <article className={`md:border-r md:pr-6 flex flex-col justify-between ${ruleColor}`}>
            <div>
              <p className={`font-code text-[11px] uppercase tracking-wider ${muted}`}>
                SPECIAL 01 · VOICE LOG
              </p>
              <h2 className="mt-1.5 font-editorial text-lg font-semibold">
                猫猫歌房与 6:00 语音条
              </h2>
              <p className={`mt-2 text-xs leading-[1.8] ${muted}`}>
                附 LV35 头号猫猫在清晨六点整发进群的 7″ 与 36″ 原始 QQ 语音条截图，可试听清唱旋律、翻看群友起哄与“67”洗脑小调。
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
              <p className={`font-code text-[11px] uppercase tracking-wider ${muted}`}>
                SPECIAL 02 · XIUXIAN MOD
              </p>
              <h2 className="mt-1.5 font-editorial text-lg font-semibold">
                akado赤毒 的 MC 修仙宗门
              </h2>
              <p className={`mt-2 text-xs leading-[1.8] ${muted}`}>
                当和平建筑党把修仙模组玩成宗门度假村：交互式《子供宗》山门建筑施工图、67 级剑坪台阶与每日宗门趣事抽签机。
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
              <p className={`font-code text-[11px] uppercase tracking-widest ${muted}`}>
                SPECIAL 03 · MEMO ARCHIVE
              </p>
              <h2 className="mt-1.5 font-editorial text-lg font-semibold">
                血魔 / 亭林 / 遐想 备忘录原稿
              </h2>
              <p className={`mt-2 text-xs leading-[1.8] ${muted}`}>
                原图对照：二十八行连环“砰” vivo 便签、十点二十《小孩瓢虫雷迪pa》情绪怪兽刀、以及骗哭全群的《温馨小剧情 🫰》。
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

        {/* Quiet Colophon Annex Strip (Hairline Divided, Zero Card Chrome) */}
        <footer
          aria-label="机械附录展室"
          className={`mt-12 border-t pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${ruleColor}`}
        >
          <div className="space-y-1">
            <p className={`font-code text-[11px] uppercase tracking-wider ${muted}`}>
              附录展室 · APPENDIX 01
            </p>
            <h2 className="font-editorial text-lg font-semibold">
              90° 十字曲轴 V8 发动机三维运行爆炸图
            </h2>
            <p className={`text-xs ${muted}`}>
              实时滑块曲柄运动 · 透视缸体观察 1-8-4-3-6-5-7-2 四冲程点火 · 运转中动态爆炸拆解与声浪合成
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenV8}
            className={`inline-flex items-center gap-2 rounded-[2px] border px-4 py-2 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              isNightTheme
                ? 'border-[#3A3E4A] text-[#E4E7EE] hover:bg-white/5'
                : 'border-[#B8B0A0] text-[#1D1B18] hover:bg-black/5'
            }`}
          >
            <span>前往 V8 发动机页面</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </main>
  );
}
