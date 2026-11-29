import { ArrowRight, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { AI_STORIES } from '../data/aiStories';
import { KODOMOSHU_STORIES } from '../data/kodomoshuStories';
import type { CollectionId } from '../types/story';
import { countStoryCharacters, estimateReadingMinutes } from '../utils/readerUtils';

interface PortalViewProps {
  onSelectCollection: (collection: CollectionId, storyId?: string) => void;
  onOpenCharacters: () => void;
}

function CoverFrame({
  src,
  alt,
  fallbackLabel,
  tone,
}: {
  src: string;
  alt: string;
  fallbackLabel: string;
  tone: 'cool' | 'warm';
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex aspect-[4/3] w-full flex-col items-center justify-center p-6 text-center ${
          tone === 'cool'
            ? 'bg-gradient-to-br from-[#ECEFF4] to-[#DCE2EC] text-[#2B4C7E]'
            : 'bg-gradient-to-br from-[#EFEAE0] to-[#DFD6C7] text-[#5C496E]'
        }`}
      >
        <BookOpen className="h-7 w-7 opacity-70" aria-hidden="true" />
        <span className="mt-3 font-editorial text-base font-medium">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <div className="aspect-[4/3] w-full overflow-hidden bg-stone-200">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
      />
    </div>
  );
}

export function PortalView({ onSelectCollection, onOpenCharacters }: PortalViewProps) {
  const aiTotalChars = AI_STORIES.reduce((sum, s) => sum + countStoryCharacters(s), 0);
  const kodoTotalChars = KODOMOSHU_STORIES.reduce((sum, s) => sum + countStoryCharacters(s), 0);

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#F8F7F4] text-[#1C1B18]">
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-24 sm:px-6 lg:px-8 lg:pt-16 lg:pb-24">
        {/* Clean Editorial Intro */}
        <section className="max-w-2xl">
          <p className="text-xs tracking-widest text-[#66635B]">双辑同人小说阅读室 · 配乐循环版</p>
          <h1
            className="mt-3 font-editorial text-3xl font-semibold tracking-tight text-[#1C1B18] sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            选择今晚要打开的那一辑
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#57534E]">
            两套截然不同的故事与版式：左辑是五位语言模型在市政夜班复核室里的冷调日常；右辑是十四位未曾谋面的少年在「子供集」QQ 群里跨过冬夜的群像长篇。
          </p>
        </section>

        {/* Two Distinct Folio Cards */}
        <section
          aria-label="小说选集入口"
          className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10 items-stretch"
        >
          {/* Collection 1: 5 AI Monograph */}
          <article className="group flex flex-col justify-between rounded-xl border border-[#DCE0E6] bg-[#F9FAFB] text-[#181A1F] overflow-hidden transition-shadow duration-200 hover:shadow-md">
            <div>
              <CoverFrame
                src="/src/assets/images/cover_ai_monograph_1795929472400.jpg"
                alt="冷调石桌上的五只陶瓷咖啡杯与牛皮纸稿件"
                fallbackLabel="硅基与余温"
                tone="cool"
              />

              <div className="p-7 sm:p-8">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#596170] tabular-nums">
                  <span>第一辑 · 档案室冷调版式</span>
                  <span aria-hidden="true">·</span>
                  <span>两篇中篇</span>
                  <span aria-hidden="true">·</span>
                  <span>约 {(aiTotalChars / 1000).toFixed(1)} 千字</span>
                  <span aria-hidden="true">·</span>
                  <span>约 {estimateReadingMinutes(aiTotalChars)} 分钟</span>
                </div>

                <h2 className="mt-3 font-editorial text-2xl font-semibold tracking-tight text-[#181A1F] sm:text-3xl">
                  五个 AI 同人集：《硅基与余温》
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-[#4A505C]">
                  ChatGPT、Claude、Gemini、DeepSeek 与 Grok 化作城西夜班文稿复核室的五位校对员。没有毁天灭地的科幻危机，只有凌晨三点的旧维修笔记、停电检修夜里的残局，和热豆浆的味道。
                </p>

                <div className="mt-6 space-y-2.5 border-t border-[#E4E7EC] pt-5">
                  {AI_STORIES.map((story) => (
                    <button
                      key={story.id}
                      type="button"
                      onClick={() => onSelectCollection('ai', story.id)}
                      className="flex w-full items-baseline justify-between gap-4 text-left text-sm cursor-pointer group/item hover:text-[#2B4C7E] transition-colors"
                    >
                      <span className="font-medium truncate">
                        {story.orderLabel} · {story.title}
                      </span>
                      <span className="text-xs text-[#6B7280] shrink-0 tabular-nums">
                        {story.chapters.length} 章
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-[#E4E7EC] bg-[#F3F5F8] px-7 py-4 sm:px-8">
              <button
                type="button"
                onClick={() => onSelectCollection('ai')}
                className="inline-flex w-full items-center justify-between rounded-md bg-[#181A1F] px-5 py-2.5 text-sm font-medium text-white cursor-pointer hover:bg-[#2B4C7E] transition-colors whitespace-nowrap"
              >
                <span>进入五个 AI 同人辑</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Collection 2: 子供集 Long Fiction */}
          <article className="group flex flex-col justify-between rounded-xl border border-[#DFD8CA] bg-[#F6F2EA] text-[#231F26] overflow-hidden transition-shadow duration-200 hover:shadow-md">
            <div>
              <CoverFrame
                src="/src/assets/images/cover_kodomoshu_notebook_1795929472830.jpg"
                alt="深夜雨窗前的台灯、摊开的笔记本、热茶与有线耳机"
                fallbackLabel="二十五时未读"
                tone="warm"
              />

              <div className="p-7 sm:p-8">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6272] tabular-nums">
                  <span>第二辑 · 深夜纸本 / 暗夜切换</span>
                  <span aria-hidden="true">·</span>
                  <span>两篇长篇</span>
                  <span aria-hidden="true">·</span>
                  <span>约 {(kodoTotalChars / 1000).toFixed(1)} 千字</span>
                  <span aria-hidden="true">·</span>
                  <span>约 {estimateReadingMinutes(kodoTotalChars)} 分钟</span>
                </div>

                <h2 className="mt-3 font-editorial text-2xl font-semibold tracking-tight text-[#231F26] sm:text-3xl">
                  子供集同人集：《二十五时未读》
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-[#544C5C]">
                  血魔、猫猫、烬缄、亭林、yukki的bass、akado赤毒、遐想等十四位只隔着 QQ 聊天和打游戏的群友。从九月拖更与月考开始，一路写到跨年夜十二点卡顿的像素烟花与未读消息。
                </p>

                <div className="mt-6 space-y-2.5 border-t border-[#E2DACB] pt-5">
                  {KODOMOSHU_STORIES.map((story) => (
                    <button
                      key={story.id}
                      type="button"
                      onClick={() => onSelectCollection('kodomoshu', story.id)}
                      className="flex w-full items-baseline justify-between gap-4 text-left text-sm cursor-pointer hover:text-[#5C496E] transition-colors"
                    >
                      <span className="font-medium truncate">
                        {story.orderLabel} · {story.title}
                      </span>
                      <span className="text-xs text-[#73697A] shrink-0 tabular-nums">
                        {story.chapters.length} 章
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 border-t border-[#E2DACB] bg-[#EFE9DD] px-7 py-4 sm:px-8">
              <button
                type="button"
                onClick={() => onSelectCollection('kodomoshu')}
                className="inline-flex flex-1 items-center justify-between rounded-md bg-[#5C496E] px-5 py-2.5 text-sm font-medium text-white cursor-pointer hover:bg-[#483857] transition-colors whitespace-nowrap"
              >
                <span>进入子供集同人辑</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenCharacters}
                className="rounded-md border border-[#CFC5B4] bg-[#F8F5EE] px-4 py-2.5 text-sm font-medium text-[#3B3342] cursor-pointer hover:bg-white transition-colors whitespace-nowrap shrink-0"
              >
                成员录
              </button>
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}
