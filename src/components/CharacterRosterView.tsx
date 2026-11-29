import { ArrowLeft } from 'lucide-react';
import { KODOMOSHU_CHARACTERS } from '../data/kodomoshuStories';

interface CharacterRosterViewProps {
  isDarkTheme: boolean;
  onBackToStories: () => void;
  onBackToPortal: () => void;
}

export function CharacterRosterView({
  isDarkTheme,
  onBackToStories,
  onBackToPortal,
}: CharacterRosterViewProps) {
  const pageBg = isDarkTheme ? 'bg-[#16151B] text-[#E3DFD6]' : 'bg-[#F6F2EA] text-[#231F26]';
  const cardBg = isDarkTheme ? 'bg-[#1D1B24] border-[#2D2A38]' : 'bg-[#FCFBF8] border-[#E4DDD0]';
  const mutedText = isDarkTheme ? 'text-[#A099AC]' : 'text-[#665F6C]';
  const accentText = isDarkTheme ? 'text-[#B8A9CE]' : 'text-[#5C496E]';

  return (
    <main className={`min-h-[calc(100vh-4rem)] transition-colors duration-200 ${pageBg}`}>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-current/10 pb-8">
          <div className="max-w-2xl">
            <p className={`text-xs tracking-widest ${mutedText}`}>子供集群像档案 · 十四位成员</p>
            <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight sm:text-4xl">
              子供集成员录
            </h1>
            <p className={`mt-3 text-sm leading-relaxed ${mutedText}`}>
              最初因为血魔写的 25 时同人聚集在一起的 QQ 群。所有人都在各自的城市读书或生活，从来没有在线下见过面，只是在深夜点亮头像、打游戏、写草稿，或者彼此盯着别做傻事。
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackToPortal}
              className="rounded-md border border-current/20 px-4 py-2 text-xs font-medium cursor-pointer hover:bg-current/5 transition-colors whitespace-nowrap"
            >
              返回选集入口
            </button>
            <button
              type="button"
              onClick={onBackToStories}
              className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                isDarkTheme
                  ? 'bg-[#9B8BB4] text-[#16151B] hover:bg-[#B2A3C9]'
                  : 'bg-[#5C496E] text-white hover:bg-[#493859]'
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>回到子供集正文</span>
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {KODOMOSHU_CHARACTERS.map((member, index) => (
            <article
              key={member.id}
              className={`rounded-lg border p-6 transition-colors ${cardBg}`}
            >
              <div className={`flex items-center gap-2 text-xs tabular-nums ${mutedText}`}>
                <span className="font-code">{String(index + 1).padStart(2, '0')}</span>
                <span aria-hidden="true">·</span>
                <span>{member.role}</span>
                <span aria-hidden="true">·</span>
                <span>{member.gradeOrStage}</span>
              </div>

              <h2 className="mt-2.5 font-editorial text-xl font-semibold">{member.name}</h2>

              <p className={`mt-1.5 text-xs font-medium ${accentText}`}>{member.traits}</p>

              <p className={`mt-3 text-sm leading-relaxed ${mutedText}`}>{member.details}</p>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
