import { ArrowLeft, ArrowRight } from 'lucide-react';
import { KODOMOSHU_CHARACTERS } from '../data/kodomoshuStories';

interface CharacterRosterViewProps {
  isDarkTheme: boolean;
  onBackToStories: () => void;
  onBackToPortal: () => void;
  onOpenMemberRoom: (memberId: string) => void;
}

export function CharacterRosterView({
  isDarkTheme,
  onBackToStories,
  onBackToPortal,
  onOpenMemberRoom,
}: CharacterRosterViewProps) {
  const pageBg = isDarkTheme ? 'bg-[#141311] text-[#E4DFD5]' : 'bg-[#F4EFE6] text-[#1D1B18]';
  const borderCol = isDarkTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const mutedText = isDarkTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accentText = isDarkTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <main className={`min-h-[calc(100vh-3.5rem)] transition-colors duration-200 ${pageBg}`}>
      <div className="mx-auto max-w-6xl px-4 py-10 pb-24 sm:px-6 lg:px-8 lg:py-14">
        <header className={`flex flex-wrap items-end justify-between gap-6 border-b-2 pb-8 ${borderCol}`}>
          <div className="max-w-2xl">
            <p className={`font-code text-xs ${mutedText}`}>
              群成员档案与十九间专属小馆 · {KODOMOSHU_CHARACTERS.length} 组
            </p>
            <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight sm:text-4xl">
              子供集成员录
            </h1>
            <p className={`mt-3 text-sm leading-relaxed ${mutedText}`}>
              今年夏天因为血魔（外号流萤/院长）写的 25 时同人慢慢聚拢到一起的 QQ 小群。每位成员（及常驻小情侣组）如今都拥有一间风格截然不同的专属互动小馆：点击任意档案底部的入口即可推门进去体验。
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackToPortal}
              className={`rounded-[2px] border px-4 py-2 text-xs font-medium cursor-pointer hover:bg-current/5 transition-colors whitespace-nowrap ${borderCol}`}
            >
              返回封面
            </button>
            <button
              type="button"
              onClick={onBackToStories}
              className={`inline-flex items-center gap-1.5 rounded-[2px] px-4 py-2 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                isDarkTheme
                  ? 'bg-[#C88E83] text-[#141311] hover:bg-[#D9A79D]'
                  : 'bg-[#8F3D38] text-[#F4EFE6] hover:bg-[#732F2B]'
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>回到子供集正文</span>
            </button>
          </div>
        </header>

        {/* Hairline Open Index Grid */}
        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {KODOMOSHU_CHARACTERS.map((member, index) => (
            <article
              key={member.id}
              className={`flex flex-col justify-between border-t pt-5 pb-2 ${borderCol}`}
            >
              <div>
                <div className={`flex items-center gap-2 font-code text-[11px] tabular-nums ${mutedText}`}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span aria-hidden="true">/</span>
                  <span className="font-ui">{member.role}</span>
                  <span aria-hidden="true">/</span>
                  <span className="font-ui">{member.gradeOrStage}</span>
                </div>

                <div className="mt-2 flex items-baseline justify-between gap-3">
                  <h2 className="font-editorial text-xl font-semibold">{member.name}</h2>
                  <span className={`font-code text-xs shrink-0 ${mutedText}`}>
                    {member.temperamentTag}
                  </span>
                </div>

                <p className={`mt-1.5 text-xs font-medium ${accentText}`}>{member.traits}</p>

                <p className={`mt-3 text-sm leading-[1.8] ${mutedText}`}>{member.details}</p>

                {member.psychology && (
                  <p className={`mt-2.5 border-l-2 pl-3 text-xs leading-[1.75] ${borderCol} ${mutedText}`}>
                    <span className={`font-medium mr-1.5 ${accentText}`}>心理防线（实证）：</span>
                    {member.psychology}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenMemberRoom(member.id)}
                  className={`inline-flex items-center gap-1.5 border-b border-current/40 pb-0.5 text-xs font-medium cursor-pointer transition-colors hover:border-current ${accentText}`}
                >
                  <span>进入 {member.name.split('（')[0]} 的专属空间</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
