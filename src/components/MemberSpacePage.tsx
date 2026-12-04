import { ArrowLeft, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { KODOMOSHU_CHARACTERS } from '../data/kodomoshuStories';
import type { ActivePage } from './TopBar';
import {
  JinjianRoom,
  MaomaoRoom,
  TinglinRoom,
  WinxRoom,
  XiaxiangRoom,
  XuemoRoom,
} from './memberRooms/CoreTrioAndAdminRooms';
import {
  AkadoRoom,
  BdcsRoom,
  BuxiangzaoqiRoom,
  FireflyRoom,
  FurryRoom,
  PupupuRoom,
  YangqiRoom,
} from './memberRooms/ActiveAndArtistRooms';
import {
  CouplesRoom,
  DafenRoom,
  QiRoom,
  XinRoom,
  YixiangRoom,
  YukkiRoom,
} from './memberRooms/JuniorAndCoupleRooms';

interface MemberSpacePageProps {
  memberId: string;
  isNightTheme: boolean;
  onSelectMember: (id: string) => void;
  onBackToRoster: () => void;
  onBackToPortal: () => void;
  onNavigatePage: (page: ActivePage) => void;
  onOpenStory: (storyId: string) => void;
  onOpenSearch: () => void;
}

const ROOM_SUBTITLES: Record<string, string> = {
  xuemo: '初三小茶桌 · 中通快递抢救、红25选曲轮盘与九点半波浪号',
  maomao: '安徽住校音台 · 4.30元板面精确配账、劝学分担器与 6:00 清唱入口',
  jinjian: '东北走读灶台 · MC《农夫乐事》无辣剔菜工坊与冬夜铁电线杆实测',
  tinglin: '宜宾高三桌面 · 唯一老主力机双号切换与红笔强行去 AI 腔板',
  xiaxiang: '湖北四十元账单桌 · 猫咖果啤记账与《温馨小剧情》标题反转折页',
  winx: '防收平板倒计时 · 政治大题间隙点播少女乐队与呼吁写阳对冲',
  firefly: '71809 高难房 · 33 级魔王曲连击台、糖四歪卡账与流萤辨析挑战',
  yangqi: '五只灰小号轮盘 · 凌晨喝油吃盐抽象实验笔记与吐槽提取 Skill',
  akado: '和平拼豆画桌 · 可点击涂色 FF 四小只拼豆格与通往《子供宗》山门',
  pupupu: '早期待班档案箱 · 聊天记录 0 条发言澄清、旁白提及核对与伴侣魅魔',
  buxiangzaoqi: '绝不早于十一点闹钟 · 66 分微积分过线仪与《温馨小剧情》逻辑拆台',
  bdcs: '国旗护卫队衣箱 · “悲哀啊。”触发签与 200 抽绿色贝斯女子水井',
  furry: '妈妈旧机延迟打字台 · 三千元压岁钱存钱罐与画毛茸茸小动物像素格',
  dafen: '九点半熄灯桌 · 三丽鸥书包、72 分数学三角形与白毛杯子狗晚安开关',
  yukki: '真实四弦入门贝斯台 · E-A-D-G 拨弦合成器与《过秦论》随机抽句接龙',
  qi: '宵崎奏式安静室 · 60BPM 老机械表实景滴答伴读与桌角静音小钢琴',
  xin: '平板 yoyo 对话匣 · 日服三彩 MMJ 吸发型抽取与五天假作业赶工条',
  yixiang: 'LV28 良心警报闸门 · 地狱刀片盖章退回台与臆响≠遐想正名站',
  couples: '全群小情侣喜报墙 · 依劲×满天星 / 菡菡×烩面 / For Seies 祝寿礼炮',
};

export function MemberSpacePage({
  memberId,
  isNightTheme,
  onSelectMember,
  onBackToRoster,
  onBackToPortal,
  onNavigatePage,
  onOpenStory,
  onOpenSearch,
}: MemberSpacePageProps) {
  const index = Math.max(
    0,
    KODOMOSHU_CHARACTERS.findIndex((m) => m.id === memberId)
  );
  const member = KODOMOSHU_CHARACTERS[index] ?? KODOMOSHU_CHARACTERS[0];
  const prevMember = KODOMOSHU_CHARACTERS[(index - 1 + KODOMOSHU_CHARACTERS.length) % KODOMOSHU_CHARACTERS.length];
  const nextMember = KODOMOSHU_CHARACTERS[(index + 1) % KODOMOSHU_CHARACTERS.length];

  const pageBg = isNightTheme ? 'bg-[#141311] text-[#E4DFD5]' : 'bg-[#F4EFE6] text-[#1D1B18]';
  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  const renderMemberRoom = () => {
    const props = { isNightTheme, onNavigatePage, onOpenStory };
    switch (member.id) {
      case 'xuemo':
        return <XuemoRoom {...props} />;
      case 'maomao':
        return <MaomaoRoom {...props} />;
      case 'jinjian':
        return <JinjianRoom {...props} />;
      case 'tinglin':
        return <TinglinRoom {...props} />;
      case 'xiaxiang':
        return <XiaxiangRoom {...props} />;
      case 'winx':
        return <WinxRoom {...props} />;
      case 'firefly':
        return <FireflyRoom {...props} />;
      case 'yangqi':
        return <YangqiRoom {...props} />;
      case 'akado':
        return <AkadoRoom {...props} />;
      case 'pupupu':
        return <PupupuRoom {...props} />;
      case 'buxiangzaoqi':
        return <BuxiangzaoqiRoom {...props} />;
      case 'bdcs':
        return <BdcsRoom {...props} />;
      case 'furry':
        return <FurryRoom {...props} />;
      case 'dafen':
        return <DafenRoom {...props} />;
      case 'yukki':
        return <YukkiRoom {...props} />;
      case 'qi':
        return <QiRoom {...props} />;
      case 'xin':
        return <XinRoom {...props} />;
      case 'yixiang':
        return <YixiangRoom {...props} />;
      case 'couples':
        return <CouplesRoom {...props} />;
      default:
        return <XuemoRoom {...props} />;
    }
  };

  return (
    <main className={`min-h-[calc(100vh-3.5rem)] overflow-x-hidden transition-colors duration-200 ${pageBg}`}>
      <div className="mx-auto max-w-6xl px-4 py-10 pb-28 sm:px-6 lg:px-8 lg:py-14">
        {/* Clean Editorial Breadcrumb & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className={`flex flex-wrap items-center gap-3 text-xs ${muted}`}>
            <button
              type="button"
              onClick={onBackToPortal}
              className="inline-flex items-center gap-1 cursor-pointer hover:underline underline-offset-4"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>封面</span>
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={onBackToRoster}
              className="cursor-pointer hover:underline underline-offset-4"
            >
              全群 {KODOMOSHU_CHARACTERS.length} 组档案
            </button>
            <span aria-hidden="true">/</span>
            <span className={accent}>
              第 {String(index + 1).padStart(2, '0')} 间成员小馆
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>搜全站</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectMember(prevMember.id)}
              aria-label={`上一位：${prevMember.name}`}
              className={`inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">上一间</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectMember(nextMember.id)}
              aria-label={`下一位：${nextMember.name}`}
              className={`inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
            >
              <span className="hidden sm:inline">下一间</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Spacious Editorial Member Masthead */}
        <header className={`mt-6 border-b-2 pb-7 ${borderCol}`}>
          <div className={`flex flex-wrap items-center gap-2 text-xs ${muted}`}>
            <span className="font-code tabular-nums">No. {String(index + 1).padStart(2, '0')}</span>
            <span aria-hidden="true">·</span>
            <span>{member.role}</span>
            <span aria-hidden="true">·</span>
            <span>{member.gradeOrStage}</span>
            <span aria-hidden="true">·</span>
            <span className={accent}>{member.temperamentTag}</span>
          </div>

          <h1
            className="mt-2 font-editorial text-3xl font-semibold tracking-tight sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            {member.name}
          </h1>

          <p className={`mt-2 text-xs font-medium ${accent}`}>
            {ROOM_SUBTITLES[member.id] ?? member.traits}
          </p>

          <p className={`mt-3 max-w-3xl text-sm leading-[1.85] ${muted}`}>
            {member.details}
          </p>

          {member.psychology && (
            <div className={`mt-4 max-w-3xl border-l-2 pl-3.5 text-xs leading-[1.8] ${borderCol} ${muted}`}>
              <span className={`font-medium mr-1.5 ${accent}`}>心理侧写与实证边界：</span>
              {member.psychology}
            </div>
          )}
        </header>

        {/* Member's Bespoke Interactive Room */}
        <section aria-label={`${member.name} 的专属互动房间`} className="mt-8">
          <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <h2 className="font-editorial text-xl font-semibold shrink-0">专属互动工作台</h2>
            <span className={`text-xs ${muted}`}>{member.traits}</span>
          </div>
          {renderMemberRoom()}
        </section>

        {/* Bottom 19-Member Quick Switcher Grid */}
        <nav aria-label="十九间成员小馆索引" className={`mt-14 border-t-2 pt-7 ${borderCol}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-editorial text-lg font-semibold">
              逛逛其他群友的小馆（共 {KODOMOSHU_CHARACTERS.length} 间）
            </h2>
            <button
              type="button"
              onClick={onBackToRoster}
              className={`text-xs underline underline-offset-4 cursor-pointer ${muted} hover:text-current`}
            >
              回到成员总目录
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {KODOMOSHU_CHARACTERS.map((m, mIdx) => {
              const active = m.id === member.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMember(m.id)}
                  className={`rounded-[2px] border px-3 py-2 text-left text-xs cursor-pointer transition-colors ${
                    active
                      ? isNightTheme
                        ? 'border-[#C88E83] bg-[#C88E83]/15 font-semibold text-[#E4DFD5]'
                        : 'border-[#8F3D38] bg-[#8F3D38]/10 font-semibold text-[#8F3D38]'
                      : `${borderCol} ${muted} hover:text-current hover:bg-current/5`
                  }`}
                >
                  <span className="font-code text-[10px] mr-1.5 opacity-65 tabular-nums">
                    {String(mIdx + 1).padStart(2, '0')}
                  </span>
                  <span className="truncate block sm:inline">{m.name}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </main>
  );
}
