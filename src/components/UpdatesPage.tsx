import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { AI_STORIES } from '../data/aiStories';
import { KODOMOSHU_CHARACTERS, KODOMOSHU_STORIES } from '../data/kodomoshuStories';
import type { CollectionId, Story } from '../types/story';
import { countStoryCharacters, estimateReadingMinutes } from '../utils/readerUtils';

interface UpdatesPageProps {
  isNightTheme: boolean;
  onOpenStory: (collection: CollectionId, storyId: string) => void;
  onOpenV8: () => void;
  onBackToPortal: () => void;
}

interface SystemUpdateNote {
  time: string;
  title: string;
  reflection: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  actionHrefLabel?: string;
}

export function UpdatesPage({
  isNightTheme,
  onOpenStory,
  onOpenV8,
  onBackToPortal,
}: UpdatesPageProps) {
  const allStories: Story[] = [...KODOMOSHU_STORIES, ...AI_STORIES];
  const totalChars = allStories.reduce((acc, item) => acc + countStoryCharacters(item), 0);

  const systemUpdates: SystemUpdateNote[] = [
    {
      time: '2026-12-04 00:50',
      title: '全员 18 份 Skill 扩写至两倍以上、全员实证心理侧写、长篇贰拾玖/叁拾与多人共现 Tag 检索上线',
      reflection:
        '完成全群 18 份人物 Skill 文档两倍以上深度扩写，补充真实群聊原话与互动细则，再次核清「亭林绝对没有电脑也没有备用机」「全群仅猫猫与氧气有备用机」「噗噗噗 ≠ 不想早起」等硬边界并清除全站 AI 套话；新增《全员心理机制与防线剖析（零乱编实证版）》（同步收录进成员录与资料库），严分原话证实、防御机制推演与材料留白，不乱编未提及过往亦不贴临床诊断标签；继写聚焦亭林、烬缄、猫猫与氧气四人的《长篇贰拾玖》《长篇叁拾》；给全部 36 篇标好 CP 与任务 Tag，取消此前检索上限截断 36 条导致每人命中数相同的问题，上线多人同章共现筛选（AND）与 Tag 过滤。',
      actionLabel: '翻开《长篇贰拾玖》',
      onAction: () => onOpenStory('kodomoshu', 'kodo-story-29'),
    },
    {
      time: '2026-12-02 20:25',
      title: '续写《长篇贰拾柒》《长篇贰拾捌》并全辑加重亭林、烬缄、猫猫与氧气戏份',
      reflection:
        '围绕群内发言最密集的亭林、烬缄、猫猫与氧气四位常驻核心，新完成《长篇贰拾柒·空间考古“啤酒烧烤”、复制简介与冷花洒》与《长篇贰拾捌·未接陌生来电、法律证据链与四个不睡的人》两部五千字长篇，还原“第五到术力口再到啤酒烧烤”黑历史、复制烬缄个人简介刷屏、冷花洒配地铁耳鸣、东北“扎脖”方言、围绕《民法典》讨论未经事先告知录音的证据效力，以及凌晨两点生喝食用油配生盐的离谱实验；同步回头在《长篇贰》至《长篇贰拾陆》中偏少涉及四人的章节里逐处增补了符合各自说话节奏的互动片段，同时严守《长篇贰拾肆》单章不超过四人的设定边界。',
      actionLabel: '翻开《长篇贰拾柒》',
      onAction: () => onOpenStory('kodomoshu', 'kodo-story-27'),
    },
    {
      time: '2026-12-02 18:55',
      title: '人物边界修订：彻底分拆「噗噗噗」与「不想早起」为两位独立成员',
      reflection:
        '根据最新核对说明：导出的两份 QQ 聊天记录中并无“噗噗噗”本人的直接发言，“不想早起”与“噗噗噗”是完全不同的两个人。已将微积分 66 分、泥电银杏、1 月 18 日无寒假作业、《劝学》千字检讨、每天睡到十一点以及对《温馨小剧情》薯条盒逻辑的吐槽，全部从噗噗噗名下抽回并单独建立《不想早起》独立 Skill（characters/buxiangzaoqi.md）与专属小馆；“噗噗噗”则保留其与伴侣“魅魔”的群内提及及早期故事线代班身份，同步把全站正文与备忘录互动逐处改清。',
    },
    {
      time: '2026-12-02 18:10',
      title: '全员 Skill 翻倍扩写、十九间成员专属小馆上线、全站搜索与六篇新作合集',
      reflection:
        '将站内全部 18 份人物 Skill 文档扩充并核清每一条聊天细节边界；为《子供集》全员 19 组人物（含情侣与忙内、新补入群友）各自搭建了一间带互动玩法的独立小馆，如血魔中通抢救台、猫猫四块三板面账单、烬缄无辣灶台、akado 拼豆画板、yukki 四弦入门贝斯调音、祈六十拍老机械表伴读、臆响良心警报器及 For Seies 祝寿礼炮；同步新增全站即时检索（快捷键 Ctrl+K）与二级视图分包按需加载；正文部分扩写了严谨控人每章不超过四人的两部好友分房长篇《贰拾叁》《贰拾肆》与年末群像《贰拾伍》《贰拾陆》，AI 辑那边则新写了一篇零 AI 套话大白话《长篇伍》与一篇故意叠满高浓度大模型八股词的爆笑对比喜剧《长篇陆》。',
    },
    {
      time: '2026-12-02 11:30',
      title: '基于两份完整群聊建立全员人物 Skill、全站设定纠偏与《长篇贰拾壹》《长篇贰拾贰》定稿',
      reflection:
        '通读近六千行完整 QQ 群聊导出记录后，补齐了每位活跃群友的独立 Skill 文档（同步收进项目资料库），新增此前漏掉的 firefly、忻、我是小姐姐臆响以及依劲×满天星、菡菡×烩面、魅魔、For Seies、直到响奏那未命名曲.；修正了全站此前的几处误记：彻底分清流萤（血魔/院长）与独立成员 firefly、将遐想从海外时差改回湖北高三、猫猫不会骑车只能步行搭公交、烬缄严守走读且不碰酒辣生肉香菜、yukki的bass 调整为阳光阴角；并基于完整群聊新写了《长篇贰拾壹》与《长篇贰拾贰》两部五千字长篇。',
    },
    {
      time: '2026-12-01 10:15',
      title: '播放器交互升级、项目资料口令库上线，全站文笔与版面复查',
      reflection:
        '补全了播放器的列表/单曲/随机三种循环模式、拖拽进度条防抖与断点重试逻辑；在封面下方开通了「项目资料与 Skill 库」入口（口令 pjsk，明文说明已同步写进 ThreefriendsREADME.md 并收进库中）；同时把全站页面里偏生硬的英文装饰标签换成顺口的中文标注，也把早期几篇《子供集》里偏长的百字对话框和套话重新揉顺了一遍。',
    },
    {
      time: '2026-12-01 09:45',
      title: '基于真实聊天语料校准《长篇拾玖》《长篇贰拾》与《长篇壹》早期片段',
      reflection:
        '回头翻看真实群聊记录，给《长篇拾玖》《长篇贰拾》和早期《长篇壹》第三章做了一轮彻底顺毛：打字框不再动辄弹出百字长段，把亭林的空格断句与硬扛反讽、烬缄的短字提问与实用护短、猫猫从逗趣切换到严肃第一人称时的口吻分开立住，同时顺着真实对话节奏把《拾玖》《贰拾》两篇扩写得更耐读。',
    },
    {
      time: '2026-12-01 05:25',
      title: '续写《长篇拾玖》《长篇贰拾》· 深夜语音房与湖北寒夜群像',
      reflection:
        '把视角进一步往《子供集》偏安静、习惯躲在角落或者拿反差掩饰情绪的几位成员身上收拢，写了《长篇拾玖·凌晨两点半的静音麦、两个小号与水下回声》与《长篇贰拾·湖北寒雨、旧录音与未寄出的灰信封》：写凌晨两点半亭林切着唯一老主力机双号的难熬夜色、祈如水般稳的陪伴、氧气拿备用机攒五只小号的胆怯缘由、湖北雨夜兼顾学业猫咖与陪玩的遐想，以及表面散漫不正经实则眼神极尖的 winx/故事书 怎样用一句冷笑话把大家安静拽到同一盏夜灯底下。',
    },
    {
      time: '2026-11-30 05:40',
      title: '增补《长篇拾柒》《长篇拾捌》、角色性格象限与封面/阅读器排版精简',
      reflection:
        '继续往后推进了一月寒潮与期末周的时间线，写出《长篇拾柒·失真信号、旧疤痕与熄灯后的防波堤》与《长篇拾捌·一月寒潮、期末卷边角与六点零一分的晴》，并重新充实了《烬缄 × 猫猫》独立番外单页；同步在成员录里标好了性格象限标签（不作多余解释），收拢了封面首屏图版比例与阅读栏冗余按钮，避免桌面首屏按钮与音乐栏撞在一起。',
      actionHref: '/?page=jinjian-maomao',
      actionHrefLabel: '打开《烬缄 × 猫猫》独立番外单页（独立页面，不可返回主站）',
    },
    {
      time: '2026-11-29 21:00',
      title: '连载校准、备用机归属核对、独立番外单页与跨仓库歌单接入',
      reflection:
        '完成站内连载设定的统一校准：合并「血魔」与外号「院长」为同一位初三女生群主（保留恋爱波浪号细节与拖更本色），确认只有「猫猫」和「氧气」持有备用机、「亭林」没有电脑且仅靠自己攒钱换来的唯一老化主力手机切双号写文；补写了《长篇拾肆》《长篇拾伍》《长篇拾陆》，并接入 GitHub 仓库 esahhk/newwebsite/music 的远程歌单与内置 Lo-fi 双模式播放器。',
    },
    {
      time: '2026-11-29 19:45',
      title: '全辑五千字扩写、三座专属馆页上线与“67”梗实装',
      reflection:
        '把《子供集》原有的长篇壹至玖全部扩写充实到五千字以上，并续写《长篇拾·vivo便签、瓢虫雷迪PA与“温馨小剧情”》《长篇拾壹·早上六点的两段语音条与“67”》《长篇拾贰·akado赤毒的MC修仙模组宗门实录》以及《长篇拾叁·半岁之后的冬夜长桌与未完草稿》。同步单独建起了“猫猫歌房”、“MC修仙”与“备忘录写文馆”。',
    },
    {
      time: '2026-11-29 14:20',
      title: '半年时间线梳理与刊物排版重整',
      reflection:
        '梳理了《子供集》从今年六月末盛夏建群到入冬跨年的时间轴，校准了 winx/故事书 跳脱好玩的聊天语气与整本的日常质感；页面本身去掉了成套的圆角卡片与装饰图标，换回更像纸本小刊和笔记本的分栏与细分割线。',
    },
    {
      time: '2026-11-29 06:00',
      title: '角色小传完善与多形式正文排版',
      reflection:
        '在正文中交替穿插了语音清唱条、红字校样批注、群投票条与备忘录清点表，把“血魔（外号院长）悄悄谈恋爱”、“猫猫喜欢唱歌与偷藏果酒”与“akado赤毒 专玩 MC 和平创造模式造建筑”融进日常聊天与截图细节里。',
    },
    {
      time: '2026-11-29 01:18',
      title: '机械附录展室：90° 十字曲轴 V8 发动机三维总成',
      reflection:
        '用三组不同角度的剖面、1-8-4-3-6-5-7-2 点火顺序的活塞滑块曲柄联动以及半速配气凸轮机构搭起了一台能在页面里边转边拆的 V8 模型，用来当作文集之外的一间小小机械展室。',
      actionLabel: '进入 V8 展室',
      onAction: onOpenV8,
    },
  ];

  const pageBg = isNightTheme ? 'bg-[#141311] text-[#E4DFD5]' : 'bg-[#F4EFE6] text-[#1D1B18]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const warmAccent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';
  const coolAccent = isNightTheme ? 'text-[#8AAAE0]' : 'text-[#2B4C7E]';

  return (
    <main className={`min-h-[calc(100vh-3.5rem)] overflow-x-hidden transition-colors duration-200 ${pageBg}`}>
      <div className="mx-auto max-w-6xl px-4 py-10 pb-24 sm:px-6 lg:px-8 lg:py-14">
        {/* Colophon Header */}
        <header className={`border-b-2 pb-8 ${borderCol}`}>
          <button
            type="button"
            onClick={onBackToPortal}
            className={`inline-flex items-center gap-1.5 text-xs cursor-pointer hover:underline underline-offset-4 ${muted}`}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>回到刊物封面</span>
          </button>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className={`text-xs ${muted}`}>
                编后记与每篇手记
              </p>
              <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight sm:text-4xl">
                更新记录与执笔手记
              </h1>
            </div>
            <div className={`font-code text-xs tabular-nums ${muted}`}>
              共 {allStories.length} 篇正文 · 约 {(totalChars / 1000).toFixed(1)} 千字
            </div>
          </div>
        </header>

        {/* Two-column Print Colophon Grid */}
        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[248px_1fr] lg:gap-14">
          {/* Left Sticky Note Rail */}
          <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
            <div className={`border-b pb-5 ${borderCol}`}>
              <h2 className="font-editorial text-base font-semibold">关于这些手记</h2>
              <p className={`mt-2.5 text-xs leading-[1.85] ${muted}`}>
                写完每一篇之后，顺手把当时的思路和删改理由留在这里。写群聊故事最忌讳端着架子讲道理，也不想靠贴标签来凑戏剧冲突；尽量多留给聊天记录里的岔开话题、半夜清唱和写到一半没交出来的草稿纸。
              </p>
            </div>

            <div className={`space-y-2 font-code text-xs ${muted}`}>
              <p>第一辑 · 五个 AI（{AI_STORIES.length} 篇）</p>
              <p>第二辑 · 子供集（{KODOMOSHU_STORIES.length} 篇）</p>
              <p>群体规模 · {KODOMOSHU_CHARACTERS.length} 组人物与情侣档案</p>
              <p>时间线 · 2026 夏至跨年（半年）</p>
            </div>

            <div className={`border-t pt-4 ${borderCol}`}>
              <p className={`text-xs ${muted}`}>
                独立单章番外
              </p>
              <a
                href="/?page=jinjian-maomao"
                className={`mt-2 inline-flex items-center gap-1.5 border-b border-current/40 pb-0.5 text-xs font-medium hover:border-current ${warmAccent}`}
              >
                <span>烬缄 × 猫猫 独立番外页</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <p className={`mt-1.5 text-[11px] leading-relaxed ${muted}`}>
                独立单页，进入后页面内无返回主站链接。
              </p>
            </div>
          </aside>

          {/* Right Main Changelog & Story Notes */}
          <div className="min-w-0 space-y-14">
            {/* Revision History */}
            <section aria-label="版式与内容修订记录">
              <h2 className={`border-b pb-3 font-editorial text-xl font-semibold ${borderCol}`}>
                版式与站内修订录
              </h2>

              <div className={`divide-y ${borderCol}`}>
                {systemUpdates.map((item) => (
                  <article key={item.title} className="py-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-editorial text-base font-semibold sm:text-lg">
                        {item.title}
                      </h3>
                      <span className={`font-code text-xs tabular-nums ${muted}`}>
                        {item.time}
                      </span>
                    </div>
                    <p className={`mt-2.5 text-sm leading-[1.85] break-words ${muted}`}>
                      {item.reflection}
                    </p>
                    {item.actionLabel && item.onAction && (
                      <button
                        type="button"
                        onClick={item.onAction}
                        className={`mt-3 inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer hover:underline underline-offset-4 ${coolAccent}`}
                      >
                        <span>{item.actionLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                    {item.actionHref && item.actionHrefLabel && (
                      <a
                        href={item.actionHref}
                        className={`mt-3 inline-flex items-center gap-1.5 border-b border-current/40 pb-0.5 text-xs font-medium hover:border-current ${warmAccent}`}
                      >
                        <span>{item.actionHrefLabel}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            </section>

            {/* Per-Story Timeline & Writer Thinking */}
            <section aria-label="各篇更新时间与执笔手记">
              <h2 className={`border-b pb-3 font-editorial text-xl font-semibold ${borderCol}`}>
                各篇更新时间与执笔思考（{allStories.length} 篇）
              </h2>

              <div className={`divide-y ${borderCol}`}>
                {allStories.map((story) => {
                  const chars = countStoryCharacters(story);
                  const isAi = story.collection === 'ai';
                  const accent = isAi ? coolAccent : warmAccent;

                  return (
                    <article key={story.id} className="py-7">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                        <div className={`flex flex-wrap items-center gap-2 text-xs ${muted}`}>
                          <span className={`font-medium ${accent}`}>
                            {isAi ? '五个 AI 辑' : '子供集辑'}
                          </span>
                          <span aria-hidden="true">/</span>
                          <span>
                            {story.orderLabel}（{story.lengthLabel}）
                          </span>
                          <span aria-hidden="true">/</span>
                          <span className="font-code tabular-nums">
                            {story.chapters.length} 章 · 约 {(chars / 1000).toFixed(1)}k 字（
                            {estimateReadingMinutes(chars)} 分钟）
                          </span>
                        </div>

                        <span className={`font-code text-xs tabular-nums shrink-0 ${muted}`}>
                          更新 {story.updatedAt}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="font-editorial text-xl font-semibold sm:text-2xl">
                            《{story.title}》
                          </h3>
                          <p className={`mt-0.5 text-xs ${muted}`}>{story.subtitle}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenStory(story.collection, story.id)}
                          className={`inline-flex items-center gap-1 border-b border-current/40 pb-0.5 text-xs font-medium cursor-pointer transition-colors hover:border-current shrink-0 ${accent}`}
                        >
                          <span>翻到这一篇</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <p className={`mt-3 text-sm leading-relaxed break-words ${muted}`}>{story.summary}</p>

                      {story.tags && story.tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {story.tags.map((tag) => (
                            <span
                              key={tag}
                              className={`rounded-[2px] border px-2 py-0.5 text-[11px] ${borderCol} ${muted}`}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Quiet Open Editorial Margin Note (No Nested Box Card) */}
                      <div className={`mt-4 border-t border-dashed pt-3 ${borderCol}`}>
                        <p className="font-editorial text-sm leading-[1.85] opacity-90 break-words">
                          <span className={`font-ui text-xs font-medium not-italic mr-2 ${accent}`}>
                            执笔手记：
                          </span>
                          {story.authorThought}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
