// public/txl/data/events-core.js
// 核心标杆事件（6大必中名场面）+ 地标副本（太古里/巨富长/44KW/工体/曼谷宋干节）+ 三幕通用R级生存事件

export const CORE_EVENTS = [
  // ==================== 6 大核心标杆事件 ====================
  {
    id: 'ev_landmark_008km',
    acts: [1, 2],
    weight: 30,
    category: 'landmark',
    condition: (s) => !s.flags.chain_boss_stage,
    meta: {
      distance: '0.08km',
      status: '刚刚活跃',
      profile: '182 / 78 / 已婚保密',
      badge: '距离极近',
      location: '写字楼18层 · 茶水间',
    },
    title: '0.08km 的禁忌闪烁',
    body: '加班到十一点，你摸鱼打开小蓝刷新，榜首弹出一个无头白衬衫喉结照，距离 0.08km。抬头一看，整层楼只剩你和刚给女儿发完晚安语音的直男部门主管。你的手机震动了一下：“这么晚还不回？来我办公室对下 PPT。”',
    choices: [
      {
        label: '端着美式推门而入，把小蓝音效调到最大试探',
        sub: '开启【直男秘恋线】｜检定：天菜度',
        tag: '禁忌开线',
        check: { stat: 'face', dc: 52, talentBonus: ['straight_curse', 'radar'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '他听到那声熟悉的“啵噜”提示音，手里的钢笔当场掉在地上。沉默三秒后他反锁了玻璃门，喉结滚动：“小声点……你平时也玩这个？”恭喜，你的职场KPI和夜间禁忌线同步开启！',
              delta: { face: 4, clout: 10, wild: 14, san: -4 },
              vfx: 'crit',
              stamp: '🔥 禁忌开启',
              tagsAdd: ['直男克星'],
              setFlags: { chain_boss_stage: 1, met_boss: true },
              highlight: '深夜办公室 0.08km 精准捕获深柜直男主管，开启禁忌支线',
            };
          }
          return {
            text: '主管面不改色地盯着你手机，淡定评价：“这软件推送广告挺吵啊，把明早的周报先改完吧。”你当场脚趾抠出三室一厅，熬到凌晨两点才下班。',
            delta: { san: -10, diva: 4, wild: 4 },
            vfx: 'disaster',
            stamp: '💀 社死加班',
            setFlags: { chain_boss_stage: 1 },
            highlight: '0.08km 试探主管翻车，喜提凌晨两点改 PPT 套餐',
          };
        },
      },
      {
        label: '截图存证，回他一句“主管我只聊工作，不聊0.08km”',
        sub: '稳健保道心｜检定：淋力',
        tag: '反客为主',
        check: { stat: 'diva', dc: 50, talentBonus: ['radar', 'lin_master'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '屏幕那头“对方正在输入…”整整闪了三分钟，最后发来一句：“辛苦了，明天调休一天，下个月给你申请调薪。”——通讯录的职场杠杆，你算是玩明白了。',
              delta: { clout: 14, san: 8, diva: 8 },
              vfx: 'crit',
              stamp: '💼 职场拿捏',
              tagsAdd: ['职场狐狸'],
              highlight: '靠一张 0.08km 截图让深柜主管主动给你批调薪',
            };
          }
          return {
            text: '你刚发完发现那0.08km其实是隔壁公司健身房的实习生，主管回了个问号：“什么0.08？你是不是加班加魔怔了？”尴尬值瞬间拉满。',
            delta: { san: -12, diva: -2 },
            vfx: 'disaster',
            stamp: '🤡 雷达误报',
          };
        },
      },
      {
        label: '立刻注销定位假装无事发生，打车回家睡大觉',
        sub: '安全第一｜稳吃道心',
        tag: '保命',
        resolve() {
          return {
            text: '你不沾已婚、不搞办公室恋情，连夜在心里默念三遍“远离直男保平安”。虽然少了点戏剧性，但明天照样能体面走进茶水间。',
            delta: { san: 8, wild: -4 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_landmark_clash',
    acts: [1, 2],
    weight: 28,
    category: 'landmark',
    meta: {
      distance: '1.2km',
      status: '奔现中',
      profile: '183 / 74 / 资料写“随缘”',
      badge: '高危撞号',
      location: '亚朵酒店 1208 房',
    },
    title: '史诗级撞号惨案',
    body: '你们在软件上聊了三天，对方头像黑皮寸头、发语音低沉磁性，你满怀期待提前洗了四十分钟澡赴约。结果酒店关门脱完外套，他突然娇羞地缩进被窝，声音升了两个八度：“讨厌，哥你轻点，人家好久没做过了~”——好家伙，两个资料写“随缘”的人，在凌晨一点的亚朵实现了史诗级对撞！',
    choices: [
      {
        label: '既然来都来了，硬着头皮当场客串一回“霸总”',
        sub: '强行跨号营业｜检定：天菜度 + 浪值',
        tag: '硬上',
        bypass: (s) => (s.role === 'side' ? { mode: 'role', label: 'Side 免疫撞号' } : s.role === 'vers' ? { mode: 'role', label: '0.5 双线通吃' } : null),
        check: { stat: 'face', dc: 58, talentBonus: ['gifted'] },
        resolve(s, out) {
          if (out === 'bypass' && s.role === 'side') {
            return {
              text: '你笑出声：“巧了，我是 Side，根本不用纠结型号！”你们当场变成纯贴贴局，抱着啃鸭脖看《甄嬛传》直到天亮，气氛意外地融洽极了。',
              delta: { san: 12, diva: 6, face: 4 },
              vfx: 'shield',
              stamp: '🧸 贴贴破局',
              tagsAdd: ['贴贴纯爱'],
              highlight: '亚朵酒店险遭撞号，亮出 Side 身份直接化险为夷变纯爱贴贴局',
            };
          }
          if (out === 'bypass' || out === 'success' || out === 'crit') {
            return {
              text: '你深吸一口气切进攻模式，居然意外开发出了隐藏潜力！事后他眼神迷离夸你技术天花板，你暗爽：果然通讯录的尽头是全能 0.5。',
              delta: { face: 8, wild: 12, san: 6, diva: 4 },
              vfx: 'crit',
              stamp: '⚡ 临场封神',
              highlight: '在亚朵酒店撞号绝境中临时切号，反手打出满星好评',
            };
          }
          return {
            text: '俩人互相谦让了二十分钟，像两根在油锅里各自害羞的麻花，最后气氛彻底冷场，房费 AA 后默默互相拉黑。',
            delta: { san: -14, wild: 4, diva: 4 },
            vfx: 'clash',
            stamp: '🚨 史诗撞号',
            tagsAdd: ['撞号受害者'],
            highlight: '亚朵酒店遭遇史诗级撞号惨案，AA房费后当场互相拉黑',
          };
        },
      },
      {
        label: '当场卸下伪装，点两杯霸王茶姬盖被子吐槽前任',
        sub: '化情敌为姐妹｜必涨淋力与道心',
        tag: '天菜变姐妹',
        resolve() {
          return {
            text: '你一声“姐妹别演了，我也是0！”，对面瞬间拍大腿笑出鹅叫。两小时后你们互换了美瞳品牌、吐槽了共同认识的渣男，正式结拜为过命闺蜜！',
            delta: { diva: 14, san: 10, clout: 4, wild: -4 },
            vfx: 'clash',
            stamp: '👯 天菜变姐妹',
            tagsAdd: ['姐妹团核心', '撞号受害者'],
            setFlags: { sister_count: 1 },
            highlight: '撞号现场果断转职闺蜜局，喜提过命姐妹一枚',
          };
        },
      },
      {
        label: '淋语核弹开喷：“下次写清型号别浪费老娘洗澡水！”',
        sub: '痛快宣泄｜检定：淋力',
        tag: '嘴替发飙',
        check: { stat: 'diva', dc: 48, talentBonus: ['lin_master'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你三分钟不带脏字把他数落到主动全额报销你的打车费和房费，出门时背影潇洒得像维密闭场超模。',
              delta: { diva: 12, clout: 6, san: 6 },
              vfx: 'crit',
              stamp: '💅 淋语完胜',
            };
          }
          return {
            text: '对面竟然也是十级淋语老法师！你们在走廊对骂到前台保安上来劝架，双双社死退房。',
            delta: { diva: 6, san: -12 },
            vfx: 'disaster',
            stamp: '📢 走廊对轰',
          };
        },
      },
    ],
  },

  {
    id: 'ev_landmark_songkran',
    acts: [2, 3],
    weight: 30,
    category: 'landmark',
    meta: {
      distance: '0.01km',
      status: '曼谷·G-Circuit',
      profile: '全亚洲天菜浓度 99%',
      badge: '地标副本',
      location: '曼谷宋干节 · 暗房电音派对',
    },
    title: '曼谷宋干节 · 暗房迷情',
    body: '四月的曼谷热浪翻涌，G-Circuit 主场舞池里挤满全亚洲最卷的肌肉天菜、白袜狼狗与霓虹汗水。激光扫过时，一个颜值像泰剧男主的混血天菜牵住你的手腕，往角落那道挂着黑绒帘的神秘入口走去——里面低音炮震耳欲聋，暗得看不清五指。',
    choices: [
      {
        label: '掀开黑帘冲进暗房！今晚不做体面人',
        sub: '超高收益与高浪值博弈｜检定：天菜度',
        tag: 'R级高能',
        check: { stat: 'face', dc: 56, talentBonus: ['gifted', 'blackout_king', 'gym_socks'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '在低频鼓点与微弱红光里，你成了整片暗房最抢手的盲盒大奖！从东京名模到新加坡金融男轮番围着你打转，你浑身散发着胜利者的费洛蒙走出幕布。',
              delta: { face: 10, diva: 8, wild: 20, san: 6, clout: 6 },
              vfx: 'crit',
              stamp: '🔥 暗房战神',
              tagsAdd: ['暗房战神', '海外视野'],
              setFlags: { visited_bangkok: true, wild_darkroom: true },
              highlight: '曼谷宋干节 G-Circuit 暗房封神，迷倒半个亚太舞池',
            };
          }
          return {
            text: '暗房里实在太黑，你激情互动半天，灯一亮发现对方竟然是你公司坐在斜对面的财务部同事！两人四目相对，连夜订了不同航班逃回国内。',
            delta: { wild: 16, san: -16, diva: 6 },
            vfx: 'disaster',
            stamp: '😱 暗房撞熟人',
            setFlags: { visited_bangkok: true, wild_darkroom: true },
            highlight: '曼谷暗房开盲盒竟开出同公司财务，双方装死至今',
          };
        },
      },
      {
        label: '在 VIP 卡座举着香槟拍大片发朋友圈，顺便社交拓圈',
        sub: '名媛排面路线｜检定：名媛力',
        tag: '精装赢家',
        check: { stat: 'clout', dc: 52, talentBonus: ['socialite_body', 'thirst_trap'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你的宋干节九宫格直接炸穿朋友圈，还顺手认识了两位定居曼谷的华裔画廊主。他们热情邀请你以后常来养老——润学的大门向你敞开了一条缝！',
              delta: { clout: 14, face: 6, san: 8, wild: 6 },
              vfx: 'crit',
              stamp: '🥂 宋干名媛',
              tagsAdd: ['海外视野'],
              setFlags: { visited_bangkok: true, overseas_ready: true },
              highlight: '宋干节 VIP 卡座精准社交，结识曼谷圈层人脉',
            };
          }
          return {
            text: '为了撑场面硬冲了一支黑桃 A，结果刷卡余额不足当场弹窗，旁边姐妹默默帮你垫了账单还发了小红书阴阳你“精装毛坯”。',
            delta: { clout: -10, san: -10, diva: 4 },
            vfx: 'disaster',
            stamp: '💳 余额不足',
          };
        },
      },
      {
        label: '婉拒暗房，拉着他去考山路吹晚风吃芒果糯米饭',
        sub: '安全纯爱线｜稳赚道心',
        tag: '纯爱',
        resolve() {
          return {
            text: '他愣了一下反而笑得很温柔：“好久没人愿意只跟我散步聊天了。”曼谷的晚风甜过糯米饭，你在喧嚣派对里保留了一丝珍贵的体面与心动。',
            delta: { san: 14, face: 4, wild: -4 },
            tagsAdd: ['海外视野'],
            setFlags: { visited_bangkok: true, love_points: 1 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_landmark_er3am',
    acts: [2, 3],
    weight: 34,
    category: 'landmark',
    condition: (s) => s.wild >= 35 || s.turn >= 10,
    meta: {
      distance: '医院急诊',
      status: '凌晨 03:17',
      profile: '72小时黄金窗口倒计时',
      badge: '风控警报',
      location: '三甲医院 · 夜间感染科',
    },
    title: '凌晨三点的急诊室惊魂',
    body: '昨夜狂欢太过上头，凌晨三点你猛然清醒，脑海里闪过几个可疑的细节——套好像破了，对方的体检报告截图也怎么看都像十年前的网图！手机屏幕映着你惨白的脸，搜索记录全是“72小时阻断药哪里买”。心跳飙到 140，这是每个爱浪通讯录最怕面对的午夜大考。',
    choices: [
      {
        label: '亮出底牌：老娘早有【小红盾 / 安全铁律】护体！',
        sub: '有随身小红盾 / PrEP / Side 角色直接触发顶级爽选项！',
        tag: '小红盾爽杀',
        bypass: (s) => {
          if (s.shield === '随身小红盾' || s.shield === 'PrEP护体' || s.shield === '安全铁律') {
            return { mode: 'shield', label: `${s.shield}护体` };
          }
          if (s.role === 'side') {
            return { mode: 'role', label: 'Side 零高危接触' };
          }
          return null;
        },
        check: { stat: 'san', dc: 78 },
        resolve(s, out) {
          if (out === 'bypass') {
            return {
              text: '你突然拍了下脑门长舒一口气：自己早把科学防护（小红盾 / 安全底线）刻进 DNA 了，根本没给病毒留半点缝隙！你在急诊室门口买了份热豆浆顺便给焦头烂额的陌生姐妹科普了 PEP 流程，功德 +999！',
              delta: { san: 18, diva: 8, clout: 4, wild: -8 },
              vfx: 'shield',
              stamp: '🛡️ 小红盾护体',
              tagsAdd: ['安全模范'],
              highlight: '凌晨三点急诊惊魂凭借科学防护从容化解，反手给路人科普小红盾',
            };
          }
          if (out === 'success' || out === 'crit') {
            return {
              text: '你强迫自己冷静核对时间线，火速挂号拿下阻断药并按时复查，虽然钱包和胃一起遭罪，但彻底立下了“以后绝不裸奔”的铁律！',
              delta: { san: 4, clout: -8, wild: -12 },
              shield: '安全铁律',
              vfx: 'shield',
              stamp: '💊 及时止损',
              highlight: '凌晨三点冲急诊及时服下72h阻断药，从此升级【安全铁律】',
            };
          }
          return {
            text: '你硬撑着心存侥幸没去医院，结果接下来整整三个月每晚失眠百度症状、暴瘦十斤，直到检测单出来全阴才抱头痛哭——道心差点直接崩碎！',
            delta: { san: -24, face: -4, wild: -10 },
            shield: '安全铁律',
            vfx: 'disaster',
            stamp: '💀 恐艾三个月',
            highlight: '凌晨三点心存侥幸差点恐艾崩盘，血的教训换来终身小红盾意识',
          };
        },
      },
      {
        label: '果断打车冲三甲感染科，花钱买安心拿72h阻断药',
        sub: '扣少量名媛力｜获得永久【随身小红盾】状态',
        tag: '科学自救',
        resolve() {
          return {
            text: '值班医生见怪不怪，熟练地给你开完 28 天阻断药并叮嘱：“下次记得先戴小红盾，别拿命拼激情。”服药副作用让你晕了两天，但复查全阴那一刻，你悟透了成年人浪的底气来自科学防护。',
            delta: { clout: -8, san: 6, wild: -12 },
            shield: '随身小红盾',
            vfx: 'shield',
            stamp: '🛡️ 升级小红盾',
            tagsAdd: ['安全模范'],
            highlight: '凌晨三点果断冲急诊拿下72h阻断药，从此随身佩戴小红盾',
          };
        },
      },
      {
        label: '疯狂连环夺命 Call 逼对方一起去疾控中心做快检',
        sub: '硬核对线｜检定：淋力',
        tag: '抓人对质',
        check: { stat: 'diva', dc: 58, talentBonus: ['lin_master', 'radar'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你连发二十条语音把他吓得连夜穿着睡衣陪你冲去快检，结果双双阴性！他为了赔罪不仅付了全部检测费，还给你买了一年份小红盾和营养品。',
              delta: { diva: 10, san: 10, clout: 4, wild: -8 },
              shield: '随身小红盾',
              vfx: 'crit',
              stamp: '🔬 双阴凯旋',
            };
          }
          return {
            text: '你刚发过去“去不去医院”，屏幕立刻弹出红色感叹号：你已被对方拉黑！你骂着娘自己去开了阻断药，发誓以后再也不信甜言蜜语。',
            delta: { san: -14, clout: -8, diva: 6, wild: -10 },
            shield: '安全铁律',
            vfx: 'disaster',
            stamp: '❗ 已被拉黑',
          };
        },
      },
    ],
  },

  {
    id: 'ev_landmark_openrel',
    acts: [2],
    weight: 28,
    category: 'landmark',
    condition: (s) => !s.flags.chain_open_stage,
    meta: {
      distance: '枕边人',
      status: '恋爱第 2 年',
      profile: '180 / 71 / 你们曾互删软件',
      badge: '情感修罗场',
      location: '合租客厅 · 深夜烛光',
    },
    title: '开放式关系的修罗场',
    body: '在一起两年进入平淡期，某晚吃完法餐，你的对象突然握住你的手深情款款：“宝贝，我最爱的永远是你，只是人性需要新鲜感……要不我们试试【开放式关系】？只要提前报备、不走心、戴小红盾就好。”——话音未落，你瞥见他手机锁屏上已经有三个未读小蓝通知。',
    choices: [
      {
        label: '微笑签下开放协议：“好啊，看谁先卷死谁！”',
        sub: '开启【开放式关系互卷线】｜高浪值高收益',
        tag: '互卷开线',
        check: { stat: 'face', dc: 52, talentBonus: ['time_lord', 'gifted'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '结果开放第一周，你每晚约到不同款式天菜，朋友圈天天九宫格；反观你对象只在软件上聊了两个照骗，第三天就开始阴阳怪气查你岗——主动权彻底反转！',
              delta: { face: 8, diva: 10, wild: 14, san: 4 },
              vfx: 'crit',
              stamp: '🔥 开放反杀',
              tagsAdd: ['时间管理大师'],
              setFlags: { chain_open_stage: 1, open_winning: true },
              highlight: '被迫同意开放式关系，结果第一周就把提出者卷到破防',
            };
          }
          return {
            text: '嘴上说得潇洒，结果周五他真打扮得花枝招展去约会时，你独自坐在客厅盯着时钟掉眼泪，道心疯狂掉血。',
            delta: { san: -14, wild: 10, diva: 4 },
            vfx: 'disaster',
            stamp: '💔 嘴硬心碎',
            setFlags: { chain_open_stage: 1 },
          };
        },
      },
      {
        label: '当场掀桌：“想出轨就直说，少拿欧美剧本糊弄老娘！”',
        sub: '绝不内耗直接分手｜淋力检定赚口碑',
        tag: '体面止损',
        check: { stat: 'diva', dc: 50, talentBonus: ['lin_master', 'cuddle_aura'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你三句话拆穿他早就在软件偷跑的事实，连夜打包走人顺便带走了当初你买的全套戴森。朋友圈发完分手声明，全城单身天菜排队来安慰你！',
              delta: { diva: 12, san: 14, clout: 6 },
              vfx: 'crit',
              stamp: '✂️ 斩断渣男',
              setFlags: { love_points: 1 },
              highlight: '当场手撕“开放式关系”绿茶提案，潇洒止损',
            };
          }
          return {
            text: '他哭着求原谅删了软件，你一时心软复合，结果半个月后又在小蓝附近0.05km刷到他开了新小号。',
            delta: { san: -12, diva: 2 },
            vfx: 'disaster',
            stamp: '🤡 反复吃回头草',
          };
        },
      },
      {
        label: '冷静反问：“行，那把房租和生活费改成 AA，感情留白”',
        sub: '理智搞钱｜名媛力与道心双收',
        tag: '清醒搞米',
        resolve() {
          return {
            text: '你把他从“灵魂伴侣”降级成“优质合租室友”，省下来的恋爱脑精力全拿去搞副业和健身。几个月后你不仅存了钱，整个人容光焕发！',
            delta: { clout: 10, san: 10, face: 4, wild: 4 },
            setFlags: { chain_open_stage: 1 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_landmark_lavender',
    acts: [3],
    weight: 34,
    category: 'landmark',
    condition: (s) => !s.flags.chain_lavender_stage,
    meta: {
      distance: '老家客厅',
      status: '大年初二',
      profile: '七大姑八大姨合围中',
      badge: '现实大考',
      location: '春节饭桌 · 催婚主战场',
    },
    title: '春节催婚 · 形婚史密斯夫妇',
    body: '刚过三十五岁门槛，大年初二的圆桌饭局变成大型公审现场。二姨手机里存了八个相亲姑娘，你妈抹着眼泪说“你再不结婚我都不敢跳广场舞”。此时你手机弹出一条私信——一位年薪百万、家里同样催婚催到发疯的酷飒拉拉高管发来合作邀约：“兄弟，演一局《史密斯夫妇》吗？”',
    choices: [
      {
        label: '签下形婚战略协议，联手冲刺奥斯卡！',
        sub: '开启【形婚史密斯夫妇线】｜检定：道心 / 影帝加成',
        tag: '形婚开线',
        check: { stat: 'san', dc: 52, talentBonus: ['closet_oscar', 'socialite_body'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你们在星巴克用 Excel 敲定了彩礼互免、财产公证与春节排班表，拍出的假婚纱照连影楼总监都感动落泪。两家父母瞬间笑开花，你成功买回未来十年的清净！',
              delta: { clout: 12, san: 10, diva: 6 },
              vfx: 'crit',
              stamp: '🎬 史密斯结盟',
              tagsAdd: ['形婚影帝'],
              setFlags: { chain_lavender_stage: 1, lavender_ally: true },
              highlight: '与年薪百万拉拉高管签订形婚剧本，正式开启史密斯夫妇生涯',
            };
          }
          return {
            text: '初步排练时你们连怎么自然牵手都像在交接接力棒，差点被你妈一眼看穿，只能花钱报表演班恶补演技。',
            delta: { clout: -6, san: -6, diva: 6 },
            setFlags: { chain_lavender_stage: 1, lavender_ally: true },
          };
        },
      },
      {
        label: '直接掀翻柜门坦白出柜：“妈，我就喜欢男的！”',
        sub: '彻底告别深柜｜检定：名媛力 + 开明家庭加成',
        tag: '正面出柜',
        bypass: (s) => (s.closet === '全网出柜' || s.talents.includes('open_family') ? { mode: 'talent', label: '开明底气' } : null),
        check: { stat: 'clout', dc: 62 },
        resolve(s, out) {
          if (out === 'bypass' || out === 'success' || out === 'crit') {
            return {
              text: '你把房本、存款和这些年的成就摆在桌上，平静又坚定地摊了牌。沉默一整晚后，你妈叹了口气给你盛了碗汤：“算了，只要你健健康康不被骗钱就行。”——柜门彻底砸碎，空气前所未有的自由！',
              delta: { san: 22, diva: 10, clout: 4 },
              closet: '全网出柜',
              vfx: 'crit',
              stamp: '🌈 破柜新生',
              tagsAdd: ['破柜勇士'],
              highlight: '大年初二饭桌正面摊牌出柜，凭实力赢得家人理解',
            };
          }
          return {
            text: '全家瞬间炸锅，哭嚎与指责轮番轰炸了三个小时。你扛着行李连夜坐高铁逃回一线城市，虽然终于不用装了，但心里沉甸甸的。',
            delta: { san: -18, diva: 8 },
            closet: '半出柜',
            vfx: 'disaster',
            stamp: '💔 破柜阵痛',
          };
        },
      },
      {
        label: '祭出“不婚主义搞事业人设”，用大红包堵住亲戚嘴',
        sub: '花钱买清静｜扣名媛力稳道心',
        tag: '钞能力',
        resolve() {
          return {
            text: '你给每个催婚长辈塞了厚实红包，顺便抛出“公司要派我去海外筹备分部”的烟雾弹。二姨立刻改口夸你年少有为，再也没提相亲。',
            delta: { clout: -10, san: 10 },
            setFlags: { overseas_ready: true },
          };
        },
      },
    ],
  },

  // ==================== 地标副本（太古里 / 巨富长 / 工体） ====================
  {
    id: 'ev_dungeon_taikooli',
    acts: [1, 2, 3],
    weight: 18,
    category: 'dungeon',
    meta: {
      distance: '0.03km',
      status: '成都 · 宇宙中心',
      profile: '十步三名媛 · 五步一街拍',
      badge: '地标副本',
      location: '成都太古里 · 漫广场',
    },
    title: '成都太古里 · 街拍修罗场',
    body: '落地成都第一站直奔太古里。下午四点的阳光打在满街的紧身白T、冰美式和始祖鸟冲锋衣上，三个扛着长焦镜头的野生街拍摄影师同时把镜头转向了你！旁边咖啡馆露天位坐着一排目光如炬的本地天菜正在暗中给你打分。',
    choices: [
      {
        label: '核心收紧、墨镜微推，走出巴黎高定闭场台步',
        sub: '硬刚太古里颜值榜｜检定：天菜度',
        tag: '颜值大考',
        check: { stat: 'face', dc: 56, talentBonus: ['gym_socks', 'socialite_body'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '当晚你的生图街拍在抖音和小红书冲上同城热榜，评论区清一色“求定位”“姐妹这是1还是0”。太古里露天座的本地天菜连夜顺着网线来私信你！',
              delta: { face: 10, clout: 10, diva: 6 },
              vfx: 'crit',
              stamp: '📸 太古里封神',
              tagsAdd: ['太古里传说'],
              highlight: '成都太古里生图街拍爆火同城，奠定都市传说基石',
            };
          }
          return {
            text: '抓拍瞬间你正好被一口冰美式呛到翻白眼，摄影师偏偏把那张做成表情包发上网，配文“成都松弛感路人”，你连夜举报侵权。',
            delta: { san: -10, diva: 6 },
            vfx: 'disaster',
            stamp: '📷 丑照出圈',
          };
        },
      },
      {
        label: '找个绝佳卡位坐下，开启小蓝雷达与露天姐妹锐评全场',
        sub: '毒舌鉴茶社交｜检定：淋力',
        tag: '吃瓜嘴替',
        check: { stat: 'diva', dc: 48, talentBonus: ['lin_master', 'radar'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你一句“那位穿高仿克罗心的姐妹走路像刚做完微创”逗得邻桌几位真名媛笑出眼泪，当场拉你进了成都顶级吃喝玩乐大群！',
              delta: { diva: 12, clout: 8, san: 6 },
              vfx: 'crit',
              stamp: '☕ 嘴替圈粉',
            };
          }
          return {
            text: '吐槽正起劲，被吐槽的那位猛男其实就坐在你背后戴着降噪耳机，转身冷冷看了你一眼，你三口喝完咖啡光速撤退。',
            delta: { san: -10, diva: 2 },
            vfx: 'disaster',
            stamp: '👀 背后说坏话',
          };
        },
      },
    ],
  },

  {
    id: 'ev_dungeon_shanghai',
    acts: [2, 3],
    weight: 18,
    category: 'dungeon',
    meta: {
      distance: '0.12km',
      status: '上海 · 巨富长',
      profile: 'Bistro / 复兴公园 / 44KW',
      badge: '地标副本',
      location: '上海巨富长 · 凌晨转场',
    },
    title: '上海巨富长 · 精装名媛局',
    body: '周五晚上的巨富长空气里都飘着 128 元一杯的自然酒和 Le Labo 33 号香水味。刚认识的沪漂名媛拉你去复兴公园某高奢 Lounge 拼卡座，号称“今晚来的全是外企 VP 和海归天菜，AA 只要 1888，错过了血亏”。',
    choices: [
      {
        label: '刷卡进场！穿最贵的战袍去收割人脉与天菜',
        sub: '高端名利场博弈｜检定：名媛力',
        tag: '名利场',
        check: { stat: 'clout', dc: 58, talentBonus: ['socialite_body', 'sugar_magnet'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你举止松弛又不失锋芒，不仅没被这群端着架子的名媛压住，还被卡座正主——一位低调的投资人爹系主动加了微信，隔天就请你去外滩吃私宴！',
              delta: { clout: 14, face: 6, wild: 8, san: 4 },
              vfx: 'crit',
              stamp: '🥂 沪圈通关',
              tagsAdd: ['巨富长常客'],
              highlight: '上海复兴公园高端卡座局反客为主，精准打入核心圈层',
            };
          }
          return {
            text: '坐下才发现全桌十个人里有八个都在拼单装 VP，唯一的大哥只顾着跟旁边的 19 岁奶狗贴贴。你花 1888 喝了两口兑水威士忌，气得连夜写小作文吐槽。',
            delta: { clout: -12, san: -10, diva: 8 },
            vfx: 'disaster',
            stamp: '💸 冤大头卡座',
          };
        },
      },
      {
        label: '婉拒拼单卡座，转头去 44KW 地下舞池蹦到天亮',
        sub: '亚文化狂欢｜浪值与淋力双涨',
        tag: '地下电音',
        resolve(s) {
          const isAlt = s.species === 'alt';
          return {
            text: isAlt
              ? '一进 44KW 你就像鱼回到深海！暗黑穿搭和精准卡点直接让你成为全场焦点，免费蹭了三杯特调还和酷哥在天台吹风聊了一夜艺术。'
              : '比起虚伪的香槟卡座，44KW 的重低音和各路自由灵魂让你彻底卸下包袱，蹦到清晨六点去吃了一碗滚烫的大肠面，爽翻！',
            delta: { diva: isAlt ? 14 : 8, wild: 12, san: 10, clout: isAlt ? 6 : 0 },
            vfx: isAlt ? 'crit' : null,
            stamp: isAlt ? '⛓️ 44KW 主场' : null,
            tagsAdd: ['44KW常客'],
          };
        },
      },
    ],
  },

  {
    id: 'ev_dungeon_gongti',
    acts: [1, 2],
    weight: 16,
    category: 'dungeon',
    meta: {
      distance: '0.05km',
      status: '北京 · 工体西门',
      profile: 'Destination 凌晨两点',
      badge: '地标副本',
      location: '北京工体 · 目的地舞池',
    },
    title: '北京工体 · Destination 午夜奇遇',
    body: '周末的工体永远不缺故事。走进 Destination 二楼舞池，熟悉的欧美 Diva 串烧震得地板发颤，空气里混合着古龙水、荷尔蒙与京片子的热情。台上猛男正在热舞，台下一位穿紧身黑背心的肌肉猛男端着两杯长岛冰茶朝你走来。',
    choices: [
      {
        label: '仰头干杯，跳上卡座跟他贴身斗舞！',
        sub: '高浪值艳遇局｜检定：浪值或天菜度',
        tag: '酒精加速',
        check: { stat: 'face', dc: 54, talentBonus: ['blackout_king', 'gifted'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你的节奏感直接点燃全场，连旁边围观的姐姐们都在尖叫拍视频！散场后你们顺理成章去三里屯吃凌晨撸串，度过了荷尔蒙爆表的一夜。',
              delta: { face: 8, wild: 16, diva: 8, san: 4 },
              vfx: 'crit',
              stamp: '🔥 工体舞王',
              highlight: '北京工体 Destination 舞池斗舞艳压全场',
            };
          }
          return {
            text: '两杯长岛冰茶下肚你直接断片，醒来发现自己躺在陌生人沙发上，对方发微信说：“兄弟你昨晚抱着我哭了俩小时，非要背诵《出师表》……”',
            delta: { wild: 14, san: -14, diva: 6 },
            vfx: 'disaster',
            stamp: '🍸 断片社死',
          };
        },
      },
      {
        label: '礼貌碰杯但绝不喝离手酒，顺便帮旁边喝醉的小弟叫车',
        sub: '安全意识拉满｜道心与口碑双赢',
        tag: '人间清醒',
        resolve() {
          return {
            text: '你牢记夜店防身铁律，不仅稳稳拿捏了氛围，还顺手救了一个差点被猥琐男拖走的新人弟弟。对方醒来后感动得给你发了大红包致谢，你的防护意识也进一步巩固。',
            delta: { san: 12, clout: 6, diva: 4, wild: -4 },
            shield: '安全铁律',
            vfx: 'shield',
            stamp: '🛡️ 夜店清醒王',
          };
        },
      },
    ],
  },

  // ==================== 第一幕通用事件（18-24岁：觉醒与软件初体验） ====================
  {
    id: 'ev_act1_first_app',
    acts: [1],
    weight: 22,
    category: 'general',
    meta: {
      distance: '0.45km',
      status: '刚注册 10 分钟',
      profile: '未读消息 37 条',
      badge: '新手村',
      location: '大学宿舍 · 凌晨两点床帘里',
    },
    title: '第一次下载小蓝的震撼教育',
    body: '你躲在熄灯后的宿舍床帘里，怀着一颗颤抖的心上传了一张自以为很帅的侧脸照。不到十分钟，提示音狂响：50岁大叔发来模糊局部照、三公里外有人问“在吗约吗”、还有个同校体育生秒点关注又秒撤回。',
    choices: [
      {
        label: '精挑细选跟那位撤回关注的同校体育生打招呼',
        sub: '校园青春线｜检定：天菜度',
        tag: '心动开局',
        check: { stat: 'face', dc: 50, talentBonus: ['radar', 'cuddle_aura'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '他秒回：“靠，居然真是你！我在操场偷偷看你好久了！”那一晚你们在天台聊到四点，你的青春第一次有了粉红滤镜。',
              delta: { san: 12, face: 6, wild: 4 },
              vfx: 'crit',
              stamp: '💘 校园心动',
              setFlags: { love_points: 1 },
              highlight: '凌晨两点在宿舍床帘里解锁人生第一次双向暗恋',
            };
          }
          return {
            text: '他装死三小时后回了一句：“不好意思，手机借我室友玩的，我是直男。”经典深柜台词让你瞬间上了一堂社会启蒙课。',
            delta: { san: -8, diva: 8 },
          };
        },
      },
      {
        label: '把发诡异照片的怪蜀黍全拉黑，立下高冷筛选文案',
        sub: '立人设涨淋力｜稳健',
        tag: '高冷立规',
        resolve() {
          return {
            text: '你在简介写下：“无照勿扰、发辣眼睛图直接挂墙、不约不聊骚。”虽然私信少了一半，但质量瞬间高了十个档次，你的通讯录审美防线正式建立。',
            delta: { diva: 10, san: 8, clout: 4 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_act1_gym_locker',
    acts: [1, 2],
    weight: 16,
    category: 'general',
    meta: {
      distance: '0.01km',
      status: '水汽氤氲',
      profile: '185 / 84 / 湿发腹肌',
      badge: '更衣室危机',
      location: '学校旁铁馆 · 淋浴间外',
    },
    title: '健身房更衣室的眼神拉丝',
    body: '练完背走进更衣室，蒸汽把镜子蒙上一层雾。隔壁柜那位常年穿灰棉裤的肌肉哥刚洗完澡出来，围着浴巾问你借吹风机，递过去时手指不经意擦过你的手背，眼神在镜子里多停了整整三秒。',
    choices: [
      {
        label: '顺势搭话约他明天一起练胸，顺便要微信',
        sub: '荷尔蒙试探｜检定：天菜度',
        tag: '直球',
        check: { stat: 'face', dc: 52, talentBonus: ['gym_socks', 'gifted'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '他嘴角一扬：“正好缺个搭子，晚上去我家吃减脂餐也行。”恭喜！不仅喜提顶级健身搭子，你的体脂率也跟着突飞猛进。',
              delta: { face: 10, wild: 10, san: 6 },
              vfx: 'crit',
              stamp: '💪 铁馆双修',
              setFlags: { gym_progress: (s.flags.gym_progress || 0) + 1 },
            };
          }
          return {
            text: '刚加上微信，他第一句话就发来一份私教课价目表：“兄弟看你体态有点圆肩，现在办 36 节打八折！”——好家伙，眼神拉丝全是为了冲业绩！',
            delta: { san: -10, clout: -4, diva: 6 },
            vfx: 'disaster',
            stamp: '📉 私教卖课',
          };
        },
      },
      {
        label: '礼貌微笑专注练自己，暗自下决心今年卷出拉丝腹肌',
        sub: '默默增肌｜稳定涨天菜度',
        tag: '苦练进化',
        resolve(s) {
          return {
            text: '你把心动转化为铁片重量，接下来的半年天天啃鸡胸肉喝蛋白粉，肩宽肉眼可见涨了一圈！',
            delta: { face: 8, san: 6 },
            setFlags: { gym_progress: (s.flags.gym_progress || 0) + 1 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_act1_roommate_check',
    acts: [1],
    weight: 15,
    category: 'general',
    meta: {
      distance: '0.00km',
      status: '险象环生',
      profile: '直男室友就在背后',
      badge: '柜门告警',
      location: '宿舍书桌前',
    },
    title: '忘切后台！直男室友凑过来看你手机',
    body: '你正在跟网友聊得火热，直男室友突然端着泡面凑到你背后：“诶哥们，你刚才那蓝图标是什么游戏啊？怎么还有距离显示，像宝可梦 GO 吗？”——屏幕上赫然是一排光着膀子的寸头头像！',
    choices: [
      {
        label: '影帝附体：“哦，这是健身房找练背搭子的极速版！”',
        sub: '深柜保命大法｜检定：道心 / 影帝加成',
        tag: '极限糊弄',
        check: { stat: 'san', dc: 48, talentBonus: ['closet_oscar', 'radar'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '直男室友深信不疑，还感叹了一句：“牛逼，现在健身圈都这么卷了吗？怪不得大家都不穿衣服拍肌肉！”你后背湿透但演技封神。',
              delta: { san: 8, diva: 8 },
              vfx: 'crit',
              stamp: '🎭 糊弄学大师',
            };
          }
          return {
            text: '话音刚落，屏幕顶部弹出一条私信预览：“哥哥，今晚戴白袜来吗？”室友手里的叉子瞬间凝固在半空，空气安静得能听见泡面吸水声。',
            delta: { san: -14, wild: 4 },
            closet: '半出柜',
            vfx: 'disaster',
            stamp: '🚪 柜门半开',
          };
        },
      },
      {
        label: '懒得装了，大方承认：“对，就是找男朋友的软件”',
        sub: '打破深柜｜直男室友反应看运气',
        tag: '主动半出柜',
        check: { stat: 'diva', dc: 52, talentBonus: ['open_family'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '室友愣了三秒，一拍你肩膀：“卧槽帅啊！那你帮我参谋参谋我追隔壁班花这身穿搭行不行？”你喜提忠实直男盟友，心里一块大石落地！',
              delta: { san: 16, diva: 6 },
              closet: '半出柜',
              vfx: 'crit',
              stamp: '🤝 室友力挺',
              highlight: '宿舍意外暴露小蓝索性坦白，反收获直男室友铁哥们支持',
            };
          }
          return {
            text: '室友表面说着“尊重理解”，但从那天起洗澡都锁两道门，还把床帘拉得比城墙还严实。你白眼翻上天：“放心，直男审美真不在我食谱里！”',
            delta: { san: -8, diva: 10 },
            closet: '半出柜',
          };
        },
      },
    ],
  },

  {
    id: 'ev_act1_catfish_date',
    acts: [1, 2],
    weight: 16,
    category: 'general',
    meta: {
      distance: '0.02km',
      status: '星巴克门口',
      profile: '网图 185 彭于晏',
      badge: '照骗核爆',
      location: '商场一楼 · 咖啡店门口',
    },
    title: '网图彭于晏，线下伏地魔',
    body: '线上聊了半个月的“185 金融男神”终于约见。你特意喷了半瓶香水、吹了两小时头发赶到星巴克，结果迎面走来一位身高不足 170、发际线退守百慕大、穿着起球秋衣的男士热情挥手：“哈喽！我本人是不是比照片更接地气？”',
    choices: [
      {
        label: '秒切演技接个假电话：“啊？我家猫生了？我马上回去！”',
        sub: '三十六计走为上｜检定：淋力',
        tag: '光速撤退',
        check: { stat: 'diva', dc: 46, talentBonus: ['time_lord', 'closet_oscar'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你对着黑屏手机飙完三十秒苦情戏，在对方还没反应过来前优雅跳上出租车，回头顺手拉黑删除一条龙！',
              delta: { diva: 8, san: 6 },
              vfx: 'crit',
              stamp: '🏃 完美撤离',
            };
          }
          return {
            text: '你正演得情真意切，手机突然响起真实来电铃声！场面尬得连星巴克店员都替你脚趾抠地。',
            delta: { san: -12, diva: 2 },
            vfx: 'disaster',
            stamp: '📱 演戏穿帮',
          };
        },
      },
      {
        label: '礼貌喝完一杯美式就当交个普通朋友，顺便套套行业情报',
        sub: '体面人格局｜可能触发隐藏惊喜',
        tag: '格局打开',
        resolve() {
          return {
            text: '聊开后发现他虽然修图下手太狠，但居然真是某大厂资深总监！不仅抢着买了单，还给了你一份超靠谱的内推渠道——有时候容忍照骗也能换来福报。',
            delta: { clout: 10, san: 8, diva: 2 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_act1_concert_diva',
    acts: [1, 2],
    weight: 14,
    category: 'general',
    meta: {
      distance: '体育场内场',
      status: '全员本质骑士',
      profile: '荧光棒海洋 · 尖叫 110dB',
      badge: '文化朝圣',
      location: '天后巡演 · 内场前三排',
    },
    title: '天后演唱会 · 大型通讯录团建',
    body: '你花重金抢到天后演唱会内场票，一落座放眼望去：左右前后方圆十米全是精致妆造的姐妹和薄肌寸头，小蓝一刷新 0.01km 内挤了八百个人！前奏一响，全场起立准备跳《舞娘》。',
    choices: [
      {
        label: '踩着鼓点全情热舞，跟旁边帅哥一起合唱到破音！',
        sub: '释放灵魂｜淋力与道心暴涨',
        tag: '团建狂欢',
        resolve() {
          return {
            text: '全场大合唱那一刻，所有的焦虑与伪装瞬间蒸发！导播大屏甚至扫到了你和旁边天菜一起比心的画面，赛博快乐直接顶满。',
            delta: { diva: 12, san: 14, face: 4, wild: 4 },
            vfx: 'crit',
            stamp: '🎤 本质骑士',
          };
        },
      },
      {
        label: '专心找角度拍神级出片打卡照，连夜剪 vlog 冲热门',
        sub: '流量变现｜检定：名媛力或淋力',
        tag: '出片打卡',
        check: { stat: 'diva', dc: 50, talentBonus: ['thirst_trap'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你的“天后内场穿搭+通讯录氛围实录”狂揽三万赞，私信里涌来一堆品牌 PR 和本地天菜！',
              delta: { clout: 12, diva: 8, face: 4 },
              vfx: 'crit',
              stamp: '🔥 爆款打卡',
            };
          }
          return {
            text: '全程低头找光修图，一抬头安可都唱完了，手机还没电关机，纯纯血亏门票钱。',
            delta: { clout: -4, san: -6 },
          };
        },
      },
    ],
  },

  // ==================== 第二幕通用事件（25-34岁：名利场与欲望修罗场） ====================
  {
    id: 'ev_act2_sugar_daddy',
    acts: [2],
    weight: 16,
    category: 'general',
    meta: {
      distance: '0.20km',
      status: '私人酒廊',
      profile: '43岁 / 181 / 腕表价值一套首付',
      badge: '资本诱惑',
      location: '国贸云端酒吧',
    },
    title: '多金爹系的副卡诱惑',
    body: '酒廊偶遇一位鬓角微霜、谈吐优雅的上市公司高管。聊了两小时后他把一张黑卡推到你面前，语气平静得像在谈并购：“你很有灵气，不用在出租屋受苦。每周陪我吃两顿饭、偶尔一起飞三亚，这张卡每月十万额度，随便刷。”',
    choices: [
      {
        label: '眉眼弯弯收下黑卡：“哥哥，那我先学着做你的情绪顾问~”',
        sub: '爆金币路线｜检定：天菜度 / 爆金币加成',
        tag: '爆金币',
        check: { stat: 'face', dc: 54, talentBonus: ['sugar_magnet', 'time_lord'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你把情绪价值拉到满格，既不卑微也不粘人，半年内不仅名媛力暴涨，还顺势跟着他学了一套高端商业人脉玩法，软饭硬吃到全圈眼红！',
              delta: { clout: 20, face: 4, wild: 10, san: -2 },
              vfx: 'crit',
              stamp: '💳 合法爆金币',
              tagsAdd: ['软饭硬吃'],
              setFlags: { sugar_king: true },
              highlight: '拿捏上市公司多金爹系，软饭硬吃实现阶层跃迁',
            };
          }
          return {
            text: '刷了两个月才发现他掌控欲极强，不仅查手机定位还要求随叫随到。你果断还卡脱身，感叹：天下果然没有免费的爱马仕。',
            delta: { clout: 6, san: -14, wild: 6 },
            vfx: 'disaster',
            stamp: '⛓️ 金丝雀警告',
          };
        },
      },
      {
        label: '把卡推回去：“卡我不要，但哥哥方便给我引荐下行业资源吗？”',
        sub: '清醒搞事业｜稳涨名媛与道心',
        tag: '人间清醒',
        resolve() {
          return {
            text: '他眼里闪过一丝真正的欣赏：“有骨气，比那些只盯着包的聪明多了。”那晚之后他成了你的职场贵人，没谈风月，却帮你撬动了职业大跃升。',
            delta: { clout: 14, san: 12, diva: 4 },
            vfx: 'crit',
            stamp: '🧠 格局拉满',
          };
        },
      },
    ],
  },

  {
    id: 'ev_act2_sauna_night',
    acts: [2],
    weight: 16,
    category: 'wild',
    condition: (s) => s.wild >= 20,
    meta: {
      distance: '0.00km',
      status: '雾气弥漫',
      profile: '仅围一条白毛巾',
      badge: '高浪值副本',
      location: '城市隐秘男士桑拿会所',
    },
    title: '雾气迷宫 · 午夜桑拿大冒险',
    body: '周五深夜被损友硬拉进传说中的老牌男士桑拿。推开湿蒸房玻璃门，浓雾里隐约晃动着十几个只围毛巾的剪影，有人轻轻碰了碰你的手臂，而另一头传来一阵可疑的脚步声。',
    choices: [
      {
        label: '凭直觉在雾里精准筛选，只跟顶级肌肉轮廓互动',
        sub: '高浪值盲盒｜检定：天菜度（狒狒自带霸主优势）',
        tag: '高风险高回报',
        bypass: (s) => (s.species === 'baboon' ? { mode: 'species', label: '狒狒·更衣室霸主' } : null),
        check: { stat: 'face', dc: 58, talentBonus: ['gifted', 'gym_socks'] },
        resolve(s, out) {
          if (out === 'bypass' || out === 'success' || out === 'crit') {
            return {
              text: '浓雾散开一线，对方居然是极品健身教练！你们在热浪里度过了心跳飙升的三十分钟，出门时你神清气爽，连皮肤都被蒸透了。',
              delta: { face: 8, wild: 16, san: 6 },
              vfx: 'crit',
              stamp: '🌫️ 雾中封神',
            };
          }
          return {
            text: '刚准备进一步动作，对方一开口浓重烟味扑面而来，雾气一散发现是个六十岁秃顶大爷！你连滚带爬冲出湿蒸房，连拖鞋都跑掉一只。',
            delta: { san: -16, wild: 10 },
            vfx: 'disaster',
            stamp: '😱 盲盒踩雷',
          };
        },
      },
      {
        label: '老实待在大厅搓澡吃免费水果，顺便偷听姐妹八卦',
        sub: '佛系养生｜稳赚道心与淋力',
        tag: '搓澡养生',
        resolve() {
          return {
            text: '你花198享受了顶级搓澡+无限量西瓜，顺便听隔壁躺椅两位资深名媛扒完半个城市圈内八卦，性价比高到离谱。',
            delta: { san: 10, diva: 8, wild: -4 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_act2_wechat_group_drama',
    acts: [2],
    weight: 15,
    category: 'general',
    meta: {
      distance: '500人大群',
      status: '99+ 红色未读',
      profile: '《一线城市名媛防雷互助群》',
      badge: '撕逼现场',
      location: '微信群聊 · 吃瓜一线',
    },
    title: '500人名媛群爆发世纪挂人大会',
    body: '下午三点摸鱼，500人通讯录大群突然炸锅！一个绿茶小网红发了十页 PDF 挂你闺蜜“抢他金主”，偏偏把你也顺带扯进去造谣“一丘之貉、全靠拼单”。全群四百双眼睛正在静静等你的回应。',
    choices: [
      {
        label: '启动十级淋语核弹，三分钟甩出高清实锤时间线反杀！',
        sub: '硬核撕逼｜检定：淋力（猴/娘暴击加成）',
        tag: '淋语核爆',
        check: { stat: 'diva', dc: 54, talentBonus: ['lin_master', 'radar'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你甩出他的原图丑照、淘宝高仿订单记录和同时撩五个人的聊天截图，配上一句封神淋语：“脚踩两条船还嫌浪大，姐妹先去把你那张精修过度的脸给缝缝吧！”全群起立鼓掌，你一夜封神全城嘴替！',
              delta: { diva: 16, clout: 10, san: 10 },
              vfx: 'crit',
              stamp: '💥 淋语核爆',
              tagsAdd: ['全城嘴替'],
              highlight: '500人名媛大群三分钟实锤反杀绿茶，封神年度嘴替',
            };
          }
          return {
            text: '你气上头打字太快手滑把自己的素颜黑历史图发进了大群！虽然一秒撤回但早被八个姐妹手速截屏，连夜社死退群。',
            delta: { san: -16, diva: -4 },
            vfx: 'disaster',
            stamp: '🤦 手滑发错图',
          };
        },
      },
      {
        label: '直接甩出律师函警告截图，懒得跟低段位打口水仗',
        sub: '降维打击｜检定：名媛力',
        tag: '法务震慑',
        check: { stat: 'clout', dc: 55 },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '律师函一发，绿茶十分钟内光速发了手写道歉信并销号跑路。大家纷纷私信夸你：“真名媛从不撕逼，直接走法务。”',
              delta: { clout: 12, san: 12, diva: 6 },
              vfx: 'crit',
              stamp: '⚖️ 降维打击',
            };
          }
          return {
            text: '对方一眼看出你的律师函是网上找的免费模板，反手嘲讽你装腔作势，群里瞬间阴阳怪气满天飞。',
            delta: { clout: -6, san: -10 },
            vfx: 'disaster',
            stamp: '📄 假律师函穿帮',
          };
        },
      },
    ],
  },

  {
    id: 'ev_act2_cosmetic_clinic',
    acts: [2, 3],
    weight: 15,
    category: 'general',
    meta: {
      distance: '医美诊所',
      status: '年龄焦虑来袭',
      profile: '热玛吉 + 水光针 + 轮廓固定',
      badge: '颜值投资',
      location: '高端轻医美 VIP 室',
    },
    title: '照镜子惊现第一条法令纹',
    body: '连续加班三个月，某天在地铁反光玻璃里你赫然看见自己脸上多了一道明显的疲惫法令纹，旁边两个 19 岁大学生脆生生喊了你一声“叔叔”。道心剧震！医美顾问立刻热情递上 38888 元“重返 18 岁套餐”。',
    choices: [
      {
        label: '咬牙刷卡上顶配热玛吉+正规三甲微调，绝不向地心引力低头！',
        sub: '花钱买青春｜扣名媛力换高额天菜度',
        tag: '颜值续费',
        resolve() {
          return {
            text: '做完恢复两周后，你紧致得像刚拆封的剥壳鸡蛋！小蓝定位一开，19岁奶狗追着叫你“清冷帅哥”，这笔钱花得太值了！',
            delta: { clout: -10, face: 14, san: 8 },
            vfx: 'crit',
            stamp: '✨ 逆龄回春',
          };
        },
      },
      {
        label: '贪便宜去工作室打“姐妹内部价”水光针',
        sub: '低成本赌狗｜极高翻车风险',
        tag: '赌脸',
        check: { stat: 'san', dc: 62 },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '居然瞎猫碰上死耗子，老板是个刚出来单干的真专家，花小钱办大事直接省下两万！',
              delta: { face: 10, clout: 4, san: 4 },
            };
          }
          return {
            text: '打完第二天你的脸肿成了一个发面馒头，足足戴了一个月口罩上班，被同事以为去拔了八颗智齿！',
            delta: { face: -12, san: -14, clout: -4 },
            vfx: 'disaster',
            stamp: '🐡 医美肿脸',
          };
        },
      },
      {
        label: '关掉焦虑！“老子靠的是成熟魅力，早睡健身比啥都强”',
        sub: '反容貌焦虑｜稳涨道心（熊/大猪/爹系有奇效）',
        tag: '精神自洽',
        resolve(s) {
          const bonus = ['bear', 'chub', 'daddy'].includes(s.species);
          return {
            text: bonus
              ? '你摸了摸脸大笑出声：别人怕老，你越成熟越值钱！省下三万八吃顿顶级海鲜不香吗？'
              : '你把省下的三万八买了定期存款和私教课，规律作息两个月后气色反而红润了不少，心态彻底稳住。',
            delta: { san: bonus ? 16 : 10, clout: 6, face: 4 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_act2_true_love_meet',
    acts: [2, 3],
    weight: 18,
    category: 'general',
    condition: (s) => !s.flags.met_soulmate,
    meta: {
      distance: '0.6km',
      status: '雨夜偶遇',
      profile: '180 / 72 / 简介只有一行字',
      badge: '稀缺纯爱',
      location: '街角24小时便利店',
    },
    title: '暴雨便利店的关东煮灵魂',
    body: '台风夜你淋成落汤鸡躲进便利店，浑身发抖。一个没玩花哨滤镜、穿着干净卫衣的男生默默递给你一把伞和一杯热萝卜关东煮：“我看你手机刚掉水里了，顺路的话我打车送你回去？”——没有试探、没有装逼、也没有查你身家，眼神干净得让你瞬间慌了神。',
    choices: [
      {
        label: '放下防备认真约会，给彼此一个慢慢了解的机会',
        sub: '开启【神仙眷侣】高概率通道｜加纯爱值',
        tag: '真爱线索',
        check: { stat: 'san', dc: 48, talentBonus: ['cuddle_aura', 'open_family'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你们没急着开房，而是从关东煮聊到周末逛公园、养猫和未来规划。在快餐爱情横行的年代，你竟然真的接住了这束温柔的光。',
              delta: { san: 16, face: 4, wild: -8 },
              vfx: 'crit',
              stamp: '💞 灵魂共振',
              tagsAdd: ['真爱上岸'],
              setFlags: { met_soulmate: true, love_points: (s.flags.love_points || 0) + 2 },
              highlight: '暴雨便利店遇见眼里只有你的笨蛋，真爱线正式点亮',
            };
          }
          return {
            text: '你因为之前受过太多伤，习惯性用冷漠和试探武装自己，他等了两周没等到回应，礼貌地退出了你的世界。你看着空荡荡的聊天框怅然若失。',
            delta: { san: -8, diva: 4 },
          };
        },
      },
      {
        label: '怀疑是不是新型杀猪盘，先查他朋友圈和社保记录再说',
        sub: '防诈雷达全开｜保命但错失心动',
        tag: '极度警惕',
        resolve() {
          return {
            text: '查完发现他居然真是老实本分的建筑设计师，但等你排查完三轮人家已经被你的面试式提问吓跑了。至少你的钱包绝对安全！',
            delta: { san: 4, diva: 6 },
          };
        },
      },
    ],
  },

  // ==================== 第三幕通用事件（35-45岁：现实大考与终局抉择） ====================
  {
    id: 'ev_act3_overseas_offer',
    acts: [3],
    weight: 18,
    category: 'general',
    meta: {
      distance: '8500km',
      status: '跨国 Offer',
      profile: '巴塞罗那 / 曼谷 / 东京',
      badge: '人生岔路',
      location: '机场 VIP 候机厅',
    },
    title: '海外调岗与润学终极抉择',
    body: '三十八岁这年，一份海外分公司负责人的调令摆在你面前——阳光海滩、婚姻平权、彻底远离亲戚催婚与深柜伪装；但代价是要放弃国内辛苦攒下的半数朋友圈与烟火气。登机口已经开始广播。',
    choices: [
      {
        label: '签字起飞！换个经纬度彻底自由呼吸',
        sub: '锁定【海外润学赢家】线索｜检定：名媛力',
        tag: '润学飞升',
        check: { stat: 'clout', dc: 58, talentBonus: ['open_family', 'socialite_body'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你在地中海阳光下租下带露台的公寓，朋友圈再也不用分组可见。周末去海滩晒太阳，活成了国内姐妹群里最羡慕的自由样本！',
              delta: { clout: 12, san: 16, face: 6 },
              closet: '全网出柜',
              vfx: 'crit',
              stamp: '✈️ 润学成功',
              tagsAdd: ['海外赢家'],
              setFlags: { overseas_win: true },
              highlight: '三十八岁果断拿下海外调令，开启阳光与平权双城生活',
            };
          }
          return {
            text: '落地才发现异国租房税高得吓人、中餐贵到离谱，小蓝附近三公里只有大胡子水手，但咬牙挺过半年后还是站稳了脚跟。',
            delta: { clout: -4, san: 4, wild: 6 },
            setFlags: { overseas_win: true },
          };
        },
      },
      {
        label: '留在国内主场！“太古里的火锅和闺蜜团我舍不得”',
        sub: '主场称王｜名媛与淋力双收',
        tag: '本土称王',
        resolve() {
          return {
            text: '你婉拒外派，用这份 Offer 反向谈下了国内总部高管位！深夜依然能随时约到三五个过命姐妹吃火锅吐槽，这才是属于你的江湖。',
            delta: { clout: 10, diva: 8, san: 10 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_act3_retirement_plan',
    acts: [3],
    weight: 17,
    category: 'general',
    meta: {
      distance: '40 岁门槛',
      status: '姐妹养老峰会',
      profile: '资产盘点 & 康养企划',
      badge: '终局布局',
      location: '闺蜜私房菜包间',
    },
    title: '四十岁终极拷问：老了谁给咱拔氧气管？',
    body: '四十岁生日局上，酒过三巡，五个同龄老姐妹围着火锅发出灵魂拷问：“咱都没娃，等七十岁住院了谁来签字、谁来推轮椅？”全场瞬间安静了五秒，随后大家把目光齐刷刷投向了最有主意的你。',
    choices: [
      {
        label: '现场起草《姐妹抱团养老信托协议》，立志建一座彩虹康养庄园！',
        sub: '豪气干云｜检定：名媛力',
        tag: '养老大计',
        check: { stat: 'clout', dc: 56 },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '大家一拍即合当场建群凑启动资金，约定老了在海南买一栋带麻将房和帅气男护工的别墅！焦虑瞬间变成了对退休生活的狂热期待。',
              delta: { clout: 12, san: 16, diva: 8 },
              vfx: 'crit',
              stamp: '🏝️ 彩虹庄园',
              tagsAdd: ['姐妹团核心'],
              highlight: '四十岁生日牵头起草姐妹抱团养老信托，全员情绪价值拉满',
            };
          }
          return {
            text: '聊到出资比例时大家突然开始互相推诿“我先观望下”，最后决定先各自买好商业保险与意定监护最靠谱。',
            delta: { san: 8, clout: 4 },
          };
        },
      },
      {
        label: '淡淡一笑：“先练好核心肌群存够钱，老娘九十岁还要自己去太古里喝美式！”',
        sub: '顶级自律｜天菜度与道心双涨',
        tag: '自律王者',
        resolve() {
          return {
            text: '你掏出刚拿到的体检全绿报告和满屏肌肉照，把一桌焦虑姐妹镇得鸦雀无声——最好的养老保障，永远是强健的肉体和充裕的余额。',
            delta: { face: 10, san: 14, clout: 6 },
            vfx: 'crit',
            stamp: '💎 冻龄传奇',
          };
        },
      },
    ],
  },

  {
    id: 'ev_act3_ex_wedding',
    acts: [3],
    weight: 16,
    category: 'general',
    meta: {
      distance: '昔日旧爱',
      status: '红色请柬',
      profile: '当年说爱你一辈子的深柜初恋',
      badge: '岁月暴击',
      location: '五星级酒店 · 宴会厅门口',
    },
    title: '前任结婚了，新娘不是你，但伴郎眼神不对劲',
    body: '你收到当年谈了三年的前任发来的婚礼请柬——他最终还是顶不住家里压力回老家娶了姑娘。你犹豫再三还是盛装出席了，结果敬酒环节他眼眶微红不敢看你，反倒是旁边身材挺拔的帅气伴郎一直在对你疯狂放电。',
    choices: [
      {
        label: '优雅敬酒祝他幸福，转头收下伴郎偷偷塞来的微信纸条',
        sub: '体面与新欢兼得｜检定：天菜度',
        tag: '优雅反杀',
        check: { stat: 'face', dc: 54 },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你随了体面份子钱、笑着拍拍前任肩膀祝他平安，出门就跟那位极品伴郎去了清吧小酌。过去彻底翻篇，而你的魅力正值巅峰！',
              delta: { face: 8, san: 14, diva: 8, wild: 6 },
              vfx: 'crit',
              stamp: '🥂 体面封神',
              setFlags: { love_points: (s.flags.love_points || 0) + 1 },
              highlight: '盛装出席前任婚礼体面告别青春，顺手拐走顶级帅伴郎',
            };
          }
          return {
            text: '酒喝多了眼泪没忍住，拉着伴郎吐槽了前任一小时当年有多抠门，结果伴郎其实是新郎亲表弟，尴尬得你连甜品都没吃就溜了。',
            delta: { san: -10, diva: 4 },
          };
        },
      },
      {
        label: '只转份子钱不去现场，独自买张机票去三亚看海度假',
        sub: '绝不自我内耗｜稳涨道心',
        tag: '放过自己',
        resolve() {
          return {
            text: '你大方转了666备注“新婚快乐，各自安好”，随后躺在亚龙湾沙滩椅上喝着椰汁——前尘往事，晒晒太阳就全干了。',
            delta: { san: 14, clout: -2, wild: -4 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_act3_young_wolf',
    acts: [3],
    weight: 16,
    category: 'general',
    meta: {
      distance: '0.15km',
      status: '21岁体院弟弟',
      profile: '185 / 76 / “叔叔好有味道”',
      badge: '年下冲击',
      location: '清吧吧台',
    },
    title: '21岁狼狗弟弟追着喊“爹地”',
    body: '四十一岁这年，你去清吧独自小酌，一位刚满二十一岁、满身荷尔蒙的体育生主动坐过来搭讪：“哥，同龄小猴都太幼稚了，我特别喜欢你这种有阅历、穿羊绒衫的大叔，今晚能去你家看你养的猫吗？”',
    choices: [
      {
        label: '笑着逗他：“可以，但先声明哥哥不付学费不买车”',
        sub: '成熟玩家的从容｜检定：道心或淋力',
        tag: '清醒年下',
        check: { stat: 'diva', dc: 52, talentBonus: ['radar'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '弟弟眼睛一亮：“我家里有矿，就图你本人帅！”你当场体验了一把被青春热烈偏爱的快乐，岁月沉淀的魅力彻底赢麻了。',
              delta: { face: 10, san: 12, wild: 10, clout: 4 },
              vfx: 'crit',
              stamp: '🐺 年下真香',
              setFlags: { love_points: (s.flags.love_points || 0) + 1 },
            };
          }
          return {
            text: '一听不爆金币，弟弟三分钟后就说“室友锁门了我先撤了”。你摇晃着威士忌轻笑：姜还是老的辣，一眼验出捞男！',
            delta: { san: 8, diva: 8 },
          };
        },
      },
      {
        label: '豪掷名媛力带他吃喝玩乐，重温一把二十岁的悸动',
        sub: '千金难买爷高兴｜花名媛换浪值与天菜',
        tag: '爷有钱任性',
        resolve() {
          return {
            text: '你大方请他吃了顶级日料、逛了买手店，换来了一整个月情绪价值拉满的甜蜜陪伴——成年人的交易，只要彼此开心就不算亏！',
            delta: { clout: -12, wild: 12, face: 8, san: 6 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_act3_health_check',
    acts: [3],
    weight: 15,
    category: 'general',
    meta: {
      distance: '体检中心',
      status: '年度大考',
      profile: '尿酸 / 肝功 / 脂肪肝警告',
      badge: '中年危机',
      location: '高端体检中心',
    },
    title: '年度体检报告：全圈都在聊养生',
    body: '曾经半夜三点还在工体蹦迪喝野格的姐妹们，如今聚会掏出来的全是辅酶Q10、护肝片和体检报告。轮到你拆开信封，医生推了推眼镜：“熬夜喝酒太多，再这么浪下去身体可要亮红灯了。”',
    choices: [
      {
        label: '痛定思痛！戒熬夜、坚持撸铁加科学 PrEP 体检管理',
        sub: '全面焕新｜升级【PrEP护体】并回满状态',
        tag: '科学自律',
        resolve() {
          return {
            text: '你把夜店预算全换成有机食材、规律健身与定期全面筛查。半年后体检指标全线飘绿，整个人状态直接秒杀一众同龄发福直男！',
            delta: { face: 8, san: 14, wild: -10 },
            shield: 'PrEP护体',
            vfx: 'shield',
            stamp: '🛡️ 健康天花板',
          };
        },
      },
      {
        label: '“人生苦短及时行乐！吃颗护肝片继续冲！”',
        sub: '叛逆狂浪｜高浪值高淋力但扣道心',
        tag: '朋克养生',
        resolve() {
          return {
            text: '你一边往威士忌里丢枸杞，一边在派对上继续艳压全场。朋克养生虽然很酷，但第二天宿醉头疼得让你怀疑人生。',
            delta: { wild: 14, diva: 8, san: -10, face: -2 },
          };
        },
      },
    ],
  },
];
