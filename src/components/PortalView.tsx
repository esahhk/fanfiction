import { ArrowRight, BookOpen, Cog } from 'lucide-react';
import { useState } from 'react';
import { AI_STORIES } from '../data/aiStories';
import { KODOMOSHU_STORIES } from '../data/kodomoshuStories';
import type { CollectionId } from '../types/story';
import { countStoryCharacters, estimateReadingMinutes } from '../utils/readerUtils';

interface PortalViewProps {
  isNightTheme: boolean;
  onSelectCollection: (collection: CollectionId, storyId?: string) => void;
  onOpenCharacters: () => void;
  onOpenUpdates: () => void;
  onOpenV8: () => void;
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
            ? 'bg-gradient-to-br from-[#ECEFF4] to-[#DCE2EC] text-[#2B4C7E] dark:from-[#1E222B] dark:to-[#272D39] dark:text-[#8FB0E0]'
            : 'bg-gradient-to-br from-[#EFEAE0] to-[#DFD6C7] text-[#5C496E] dark:from-[#211E29] dark:to-[#2B2635] dark:text-[#B8A9CE]'
        }`}
      >
        <BookOpen className="h-7 w-7 opacity-70" aria-hidden="true" />
        <span className="mt-3 font-editorial text-base font-medium">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <div className="aspect-[4/3] w-full overflow-hidden bg-stone-200 dark:bg-stone-800">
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

export function PortalView({
  isNightTheme,
  onSelectCollection,
  onOpenCharacters,
  onOpenUpdates,
  onOpenV8,
}: PortalViewProps) {
  const aiTotalChars = AI_STORIES.reduce((sum, s) => sum + countStoryCharacters(s), 0);
  const kodoTotalChars = KODOMOSHU_STORIES.reduce((sum, s) => sum + countStoryCharacters(s), 0);

  return (
    <main
      className={`min-h-[calc(100vh-4rem)] transition-colors duration-200 ${
        isNightTheme ? 'bg-[#14151A] text-[#E4E2DC]' : 'bg-[#F8F7F4] text-[#1C1B18]'
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-24 sm:px-6 lg:px-8 lg:pt-16 lg:pb-24">
        {/* Clean Editorial Intro */}
        <section className="max-w-2xl">
          <p className={`text-xs tracking-widest ${isNightTheme ? 'text-[#9BA0AE]' : 'text-[#66635B]'}`}>
            双辑同人小说阅读室 · 配乐循环版
          </p>
          <h1
            className="mt-3 font-editorial text-3xl font-semibold tracking-tight sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            选择今晚要打开的那一辑
          </h1>
          <p className={`mt-4 text-base leading-relaxed ${isNightTheme ? 'text-[#A9A69F]' : 'text-[#57534E]'}`}>
            两套截然不同的故事与版式：左辑是五位语言模型在市政夜班复核室里的冷调日常；右辑是十五位未曾谋面的少年在「子供集」QQ 群里跨过四季的群像长篇。
          </p>
          <button
            type="button"
            onClick={onOpenUpdates}
            className={`mt-4 inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer underline underline-offset-4 transition-colors ${
              isNightTheme ? 'text-[#B8A9CE] hover:text-white' : 'text-[#5C496E] hover:text-[#1C1B18]'
            }`}
          >
            <span>查看每篇更新时间与 AI 创作思考手记</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>

        {/* Two Distinct Folio Cards */}
        <section
          aria-label="小说选集入口"
          className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10 items-stretch"
        >
          {/* Collection 1: 5 AI Monograph */}
          <article
            className={`group flex flex-col justify-between rounded-xl border overflow-hidden transition-shadow duration-200 hover:shadow-md ${
              isNightTheme
                ? 'border-[#2B2F3B] bg-[#1A1C23] text-[#E4E7EE]'
                : 'border-[#DCE0E6] bg-[#F9FAFB] text-[#181A1F]'
            }`}
          >
            <div>
              <CoverFrame
                src="/src/assets/images/cover_ai_monograph_1795929472400.jpg"
                alt="冷调石桌上的五只陶瓷咖啡杯与牛皮纸稿件"
                fallbackLabel="硅基与余温"
                tone="cool"
              />

              <div className="p-7 sm:p-8">
                <div
                  className={`flex flex-wrap items-center gap-2 text-xs tabular-nums ${
                    isNightTheme ? 'text-[#929AB0]' : 'text-[#596170]'
                  }`}
                >
                  <span>第一辑 · 档案室冷调版式</span>
                  <span aria-hidden="true">·</span>
                  <span>{AI_STORIES.length} 篇中篇</span>
                  <span aria-hidden="true">·</span>
                  <span>约 {(aiTotalChars / 1000).toFixed(1)} 千字</span>
                  <span aria-hidden="true">·</span>
                  <span>约 {estimateReadingMinutes(aiTotalChars)} 分钟</span>
                </div>

                <h2 className="mt-3 font-editorial text-2xl font-semibold tracking-tight sm:text-3xl">
                  五个 AI 同人集：《硅基与余温》
                </h2>

                <p className={`mt-3 text-sm leading-relaxed ${isNightTheme ? 'text-[#B2B8C6]' : 'text-[#4A505C]'}`}>
                  ChatGPT、Claude、Gemini、DeepSeek 与 Grok 化作城西夜班文稿复核室的五位校对员。没有毁天灭地的科幻危机，只有凌晨三点的旧维修笔记、停电检修夜里的残局，以及回南天一碗底盐的烟火气。
                </p>

                <div
                  className={`mt-6 space-y-2.5 border-t pt-5 ${
                    isNightTheme ? 'border-[#2A2E3A]' : 'border-[#E4E7EC]'
                  }`}
                >
                  {AI_STORIES.map((story) => (
                    <button
                      key={story.id}
                      type="button"
                      onClick={() => onSelectCollection('ai', story.id)}
                      className={`flex w-full items-baseline justify-between gap-4 text-left text-sm cursor-pointer transition-colors ${
                        isNightTheme ? 'hover:text-[#8FB0E0]' : 'hover:text-[#2B4C7E]'
                      }`}
                    >
                      <span className="font-medium truncate">
                        {story.orderLabel} · {story.title}
                      </span>
                      <span
                        className={`text-xs shrink-0 tabular-nums ${
                          isNightTheme ? 'text-[#878FA3]' : 'text-[#6B7280]'
                        }`}
                      >
                        {story.chapters.length} 章
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div
              className={`border-t px-7 py-4 sm:px-8 ${
                isNightTheme ? 'border-[#2A2E3A] bg-[#16181F]' : 'border-[#E4E7EC] bg-[#F3F5F8]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectCollection('ai')}
                className={`inline-flex w-full items-center justify-between rounded-md px-5 py-2.5 text-sm font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  isNightTheme
                    ? 'bg-[#2B4C7E] text-white hover:bg-[#365D98]'
                    : 'bg-[#181A1F] text-white hover:bg-[#2B4C7E]'
                }`}
              >
                <span>进入五个 AI 同人辑</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Collection 2: 子供集 Long Fiction */}
          <article
            className={`group flex flex-col justify-between rounded-xl border overflow-hidden transition-shadow duration-200 hover:shadow-md ${
              isNightTheme
                ? 'border-[#2F2A3B] bg-[#1C1A23] text-[#E3DFD6]'
                : 'border-[#DFD8CA] bg-[#F6F2EA] text-[#231F26]'
            }`}
          >
            <div>
              <CoverFrame
                src="/src/assets/images/cover_kodomoshu_notebook_1795929472830.jpg"
                alt="深夜雨窗前的台灯、摊开的笔记本、热茶与有线耳机"
                fallbackLabel="二十五时未读"
                tone="warm"
              />

              <div className="p-7 sm:p-8">
                <div
                  className={`flex flex-wrap items-center gap-2 text-xs tabular-nums ${
                    isNightTheme ? 'text-[#A099AC]' : 'text-[#6B6272]'
                  }`}
                >
                  <span>第二辑 · 深夜纸本手记</span>
                  <span aria-hidden="true">·</span>
                  <span>{KODOMOSHU_STORIES.length} 篇长篇</span>
                  <span aria-hidden="true">·</span>
                  <span>约 {(kodoTotalChars / 1000).toFixed(1)} 千字</span>
                  <span aria-hidden="true">·</span>
                  <span>约 {estimateReadingMinutes(kodoTotalChars)} 分钟</span>
                </div>

                <h2 className="mt-3 font-editorial text-2xl font-semibold tracking-tight sm:text-3xl">
                  子供集同人集：《二十五时未读》
                </h2>

                <p className={`mt-3 text-sm leading-relaxed ${isNightTheme ? 'text-[#B5AFC0]' : 'text-[#544C5C]'}`}>
                  血魔、猫猫、烬缄、亭林、院长、yukki的bass、akado赤毒等十五位只隔着 QQ 聊天和打游戏的群友。从九月拖更、跨年像素雪屋、夏夜语音合唱到秋风与初雪，全八篇共四十章群像长篇。
                </p>

                <div
                  className={`mt-6 grid grid-cols-1 gap-x-5 gap-y-2 border-t pt-5 sm:grid-cols-2 ${
                    isNightTheme ? 'border-[#2E293A]' : 'border-[#E2DACB]'
                  }`}
                >
                  {KODOMOSHU_STORIES.map((story) => (
                    <button
                      key={story.id}
                      type="button"
                      onClick={() => onSelectCollection('kodomoshu', story.id)}
                      className={`flex w-full items-baseline justify-between gap-2 text-left text-[13px] cursor-pointer transition-colors ${
                        isNightTheme ? 'hover:text-[#B8A9CE]' : 'hover:text-[#5C496E]'
                      }`}
                    >
                      <span className="font-medium truncate">
                        {story.orderLabel} · {story.title}
                      </span>
                      <span
                        className={`text-[11px] shrink-0 tabular-nums ${
                          isNightTheme ? 'text-[#8F879D]' : 'text-[#73697A]'
                        }`}
                      >
                        {story.chapters.length}章
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div
              className={`flex items-center gap-3 border-t px-7 py-4 sm:px-8 ${
                isNightTheme ? 'border-[#2E293A] bg-[#18161E]' : 'border-[#E2DACB] bg-[#EFE9DD]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectCollection('kodomoshu')}
                className={`inline-flex flex-1 items-center justify-between rounded-md px-5 py-2.5 text-sm font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  isNightTheme
                    ? 'bg-[#9B8BB4] text-[#16151B] hover:bg-[#B2A3C9]'
                    : 'bg-[#5C496E] text-white hover:bg-[#483857]'
                }`}
              >
                <span>进入子供集同人辑</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenCharacters}
                className={`rounded-md border px-4 py-2.5 text-sm font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  isNightTheme
                    ? 'border-[#383247] bg-[#24212E] text-[#E3DFD6] hover:bg-[#2E2A3A]'
                    : 'border-[#CFC5B4] bg-[#F8F5EE] text-[#3B3342] hover:bg-white'
                }`}
              >
                成员录
              </button>
            </div>
          </article>
        </section>

        {/* Quiet Link Strip to 3D V8 Engine Inspection Room */}
        <section
          aria-label="特别展厅：4.0L V8 发动机三维拆解"
          className={`mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border px-6 py-5 transition-colors ${
            isNightTheme
              ? 'border-[#2A2D38] bg-[#191B22] text-[#E4E7EE]'
              : 'border-[#DEDAD0] bg-[#F2F0EA] text-[#1C1B18]'
          }`}
        >
          <div className="flex items-start sm:items-center gap-3.5">
            <Cog
              className={`h-5 w-5 shrink-0 mt-0.5 sm:mt-0 ${
                isNightTheme ? 'text-[#8FB0E0]' : 'text-[#2B4C7E]'
              }`}
              aria-hidden="true"
            />
            <div>
              <h2 className="font-editorial text-base font-semibold">
                机械附录展室 · 90° 十字曲轴 V8 发动机三维运行爆炸图
              </h2>
              <p className={`mt-0.5 text-xs ${isNightTheme ? 'text-[#9BA0AE]' : 'text-[#66635B]'}`}>
                支持运行中实时爆炸拆解、透视缸体观察四冲程点火（1-8-4-3-6-5-7-2）、转速调节与部件参数点击检视。
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenV8}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              isNightTheme
                ? 'bg-[#2B4C7E] text-white hover:bg-[#365D98]'
                : 'bg-[#181A1F] text-white hover:bg-[#2B4C7E]'
            }`}
          >
            <span>进入 V8 发动机页面</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>
      </div>
    </main>
  );
}
