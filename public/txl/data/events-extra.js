// public/txl/data/events-extra.js
// 补齐剩余物种专属事件（猴/竹节虫/狒狒/白袜体育生/拼单名媛/爹系）+ 6 个高能日常/高浪值R级事件，总事件池突破 62+

export const EXTRA_EVENTS = [
  {
    id: 'ev_sp_monkey_involution',
    acts: [1, 2],
    weight: 42,
    category: 'species',
    condition: (s) => s.species === 'monkey',
    meta: {
      distance: '0.11km',
      status: '猴山卷王局',
      profile: '周围 1km 内 148 只同类',
      badge: '猴 专属',
      location: '网红火锅店拼桌',
    },
    title: '【猴 专属】猴山内卷：一桌八个精瘦帅哥全在暗中鉴茶',
    body: '闺蜜攒了个“优质脱单局”，推门一看你瞬间血压飙升——圆桌坐着八个清一色 176、体脂 10%、留着同款微分碎盖的瘦猴！桌上仅有的那位 185 肌肉 1 还没坐热，七只姐妹已经开始明里暗里互相拉踩抢话筒。',
    choices: [
      {
        label: '祭出【猴山内卷】嘴替暴击，把七只绿茶精准点草成背景板！',
        sub: '猴被动淋语暴击｜检定：淋力',
        tag: '猴王登基',
        check: { stat: 'diva', dc: 48, talentBonus: ['lin_master'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你全程笑着给猛 1 夹毛肚，顺带三句软刀子把对面茶艺大师噎到狂喝酸梅汤！散场时猛 1 唯独送你回了家，七只姐妹连夜把你奉为新晋猴王！',
              delta: { diva: 14, face: 8, san: 8, wild: 6 },
              vfx: 'crit',
              stamp: '🐒 猴山卷王',
            };
          }
          return {
            text: '八只猴斗得两败俱伤，最后那位 185 肌肉 1 被你们的叽叽喳喳吓跑，偷偷加了旁边端菜的熊系服务员微信！',
            delta: { diva: 6, san: -10 },
            vfx: 'disaster',
            stamp: '💨 猛1跑路',
          };
        },
      },
      {
        label: '懒得抢那一个臭男人，直接带头把脱单局变成八人吐槽姐妹趴！',
        sub: '化卷为爱｜道心与姐妹团双丰收',
        tag: '全员姐妹',
        resolve() {
          return {
            text: '你举杯高呼“男人如衣服，姐妹如手足”，全桌瞬间放下敌意疯狂交换医美避雷清单，喜提七个过命闺蜜！',
            delta: { san: 12, diva: 10, clout: 4 },
            tagsAdd: ['姐妹团核心'],
          };
        },
      },
    ],
  },

  {
    id: 'ev_sp_stick_filter',
    acts: [1, 2],
    weight: 42,
    category: 'species',
    condition: (s) => s.species === 'stick',
    meta: {
      distance: '0.04km',
      status: '清冷氛围感拉满',
      profile: '187 / 60 移动高定衣架',
      badge: '竹节虫 专属',
      location: '美术馆光影走廊',
    },
    title: '【竹节虫 专属】穿大衣像巴黎超模，脱衣服像医学挂图',
    body: '凭着一米八七纸片人神级骨架，你在美术馆穿长风衣拍出的清冷侧影直接收割五万小红书赞！结果当晚和慕名而来的肌肉天菜转场酒店，刚一脱掉风衣，对方摸着你清晰可数的肋骨陷入温柔的担忧：“宝贝……你是不是三年没吃过碳水了？”',
    choices: [
      {
        label: '反手开启“病娇清冷美人”演技：“风大，哥哥抱紧我就暖和了~”',
        sub: '氛围感拉满｜检定：天菜度',
        tag: '清冷滤镜',
        check: { stat: 'face', dc: 50, talentBonus: ['thirst_trap'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '这股脆弱又高级的破碎感直接戳穿了猛男的保护欲！不仅当晚极致温柔，第二天早上还亲自给你煲了三大碗老鸭汤补身体！',
              delta: { face: 10, clout: 10, san: 10, wild: 6 },
              vfx: 'crit',
              stamp: '🦗 清冷绝杀',
            };
          }
          return {
            text: '结果对方用力一抱差点把你肋骨勒出脆响，你疼得当场喊停，气氛瞬间变成骨科急诊预演。',
            delta: { san: -8, diva: 4 },
          };
        },
      },
      {
        label: '笑场拉着他点两份豪华宵夜大炫碳水，顺便规划增肌计划',
        sub: '快乐干饭｜推进增肌进化线',
        tag: '增肌觉醒',
        resolve(s) {
          return {
            text: '猛男立刻化身你的专属营养师，天天盯着你吃牛排喝增肌粉，你的体态开始悄悄向薄肌天菜演变！',
            delta: { san: 10, face: 6 },
            setFlags: { gym_progress: (s.flags.gym_progress || 0) + 1 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_sp_baboon_gym',
    acts: [1, 2, 3],
    weight: 42,
    category: 'species',
    condition: (s) => s.species === 'baboon',
    meta: {
      distance: '0.00km',
      status: '铁馆食物链顶端',
      profile: '卧推 150kg · 短寸战神',
      badge: '狒狒 专属',
      location: '硬核力量举健身房 · 蒸汽室',
    },
    title: '【狒狒 专属】更衣室霸主：全馆猴与名媛集体膜拜',
    body: '你刚推完 150 公斤卧推走进更衣室，粗壮的斜方肌和汗珠在顶灯下自带王者威压。刚才还在更衣室门口大声阴阳怪气的两只拼单名媛见你推门，瞬间噤若寒蝉、礼貌让道，连眼神里都透着敬畏与仰慕。',
    choices: [
      {
        label: '享受绝对压制力，顺手指导旁边紧张的萌新小猴练硬拉',
        sub: '更衣室霸主主场｜全维稳涨',
        tag: '硬汉风度',
        resolve() {
          return {
            text: '你声音低沉帮小猴纠正了腰背发力，小猴红着脸当场要买你的私教课！硬汉温柔起来，杀伤力直接翻倍。',
            delta: { face: 12, clout: 10, san: 10, wild: 6 },
            vfx: 'crit',
            stamp: '🦍 霸主降临',
          };
        },
      },
      {
        label: '拍一组硬核更衣室泵感大片发小红书，收割十万垂类流量',
        sub: '流量变现｜名媛与天菜大涨',
        tag: '力量美学',
        resolve() {
          return {
            text: '蛋白粉品牌和运动内衣商单像雪花一样飞来，靠肌肉实现名媛力自由就是这么爽！',
            delta: { clout: 14, face: 10, diva: 4 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_sp_jock_socks',
    acts: [1, 2],
    weight: 44,
    category: 'species',
    condition: (s) => s.species === 'jock' && s.age < 28,
    meta: {
      distance: '0.02km',
      status: '青春限定 SSR',
      profile: '刚踢完球 · 中筒白袜',
      badge: '体育生 专属',
      location: '大学操场看台 · 夕阳下',
    },
    title: '【白袜体育生 专属】一双原味白袜引发的竞拍风暴',
    body: '你刚跑完五公里在看台系鞋带，随手发了张球裤配白袜的夕阳对镜拍。不到一小时，私信里涌入三位出手阔绰的神秘收藏家，有人直接开价 3000 块求购你脚上这双刚跑完步的白袜，还附带“绝不纠缠、顺丰到付”。',
    choices: [
      {
        label: '“青春保质期有限，有米不赚王八蛋！”匿名快递收割第一桶金',
        sub: '提前攒足名媛力对抗28岁退化诅咒！',
        tag: '合法搞米',
        resolve() {
          return {
            text: '你用小号发完匿名顺丰，手机秒响“微信收款 3000 元”！转头买了一打三十块钱的新白袜，第一次体会到青春硬通货的离谱溢价！',
            delta: { clout: 16, wild: 10, san: 4 },
            vfx: 'crit',
            stamp: '🧦 白袜印钞机',
            highlight: '凭青春限定白袜光环匿名变现，提前为 28 岁大考储备名媛资本',
          };
        },
      },
      {
        label: '礼貌拒绝怪癖订单，专心用颜值接正规运动品牌平面拍摄',
        sub: '正轨变现｜天菜与名媛稳涨',
        tag: '正规出道',
        resolve() {
          return {
            text: '你接下了运动大牌的校园推广大片，体面赚到第一笔通告费，还保持了清清爽爽的少年感。',
            delta: { face: 10, clout: 10, san: 10 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_sp_socialite_pool',
    acts: [1, 2],
    weight: 44,
    category: 'species',
    condition: (s) => s.species === 'socialite',
    meta: {
      distance: '0.01km',
      status: '六人拼单套房',
      profile: '宝格丽泳池 · 每人出 480',
      badge: '拼单名媛 专属',
      location: '顶级奢华酒店无边泳池',
    },
    title: '【拼单名媛 专属】六人拼五星泳池大片，竟迎面撞见前任！',
    body: '你和五位姐妹 AA 凑钱订了宝格丽江景套房轮流去无边泳池拍“独享周末”大片！轮到你披着浴袍端起香槟摆出漫不经心的贵族姿势时，旁边私人躺椅上的墨镜男缓缓摘下眼镜——竟然是你当年嫌人家太穷狠心踹掉的前任，如今正挽着一位新晋金融新贵！',
    choices: [
      {
        label: '演技全开！优雅举杯致意：“哟，你也来这散心呀？我今晚包了整层~”',
        sub: '精装滤镜硬撑｜20%社死风险，成功名媛力暴涨',
        tag: '死撑排面',
        check: { stat: 'clout', dc: 56, talentBonus: ['socialite_body', 'closet_oscar'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你气场稳得像真业主，把前任唬得一愣一愣的，连他身边的金融新贵都以为你是隐形富二代，主动过来递了名片！这一波装逼装出了真实资源！',
              delta: { clout: 16, diva: 10, san: 8 },
              vfx: 'crit',
              stamp: '🥂 精装封神',
              highlight: '宝格丽六人拼单撞见前任，靠顶级演技硬撑气场反收金融新贵名片',
            };
          }
          return {
            text: '话音刚落，跟你拼单的姐妹在岸边大喊：“快点拍完轮到我穿那件借来的浴袍了！”前任笑到香槟喷出半米远，当场触发史诗社死！',
            delta: { san: -16, clout: -8, diva: 4 },
            vfx: 'disaster',
            stamp: '💀 拼单穿帮',
          };
        },
      },
      {
        label: '大大方方打招呼拍完就撤，绝不在前任面前内耗一秒钟',
        sub: '稳健保道心｜不丢风度',
        tag: '体面撤退',
        resolve() {
          return {
            text: '你微笑点头“好久不见，祝幸福”，发完精修九宫格照样收获五百个赞，体面人从不跟前任较劲。',
            delta: { san: 10, clout: 6, face: 4 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_sp_daddy_golddigger',
    acts: [2, 3],
    weight: 44,
    category: 'species',
    condition: (s) => s.species === 'daddy',
    meta: {
      distance: '0.06km',
      status: '降维打击时刻',
      profile: '20岁哭穷甜弟 × 成熟多金Daddy',
      badge: '爹系 专属',
      location: '私人会所威士忌吧',
    },
    title: '【爹系 专属】小奶狗哭诉“交不起房租”：真爱还是专业捞男？',
    body: '认识才两周的 20 岁甜系弟弟突然在深夜红着眼眶给你发语音，声音颤抖：“Daddy，房东明天要涨租，我实习工资还没发，要是凑不齐一万八就要睡桥洞了……但我不想麻烦你……”话术精准得像背过《捞男速成指南》。',
    choices: [
      {
        label: '微微笑着点支雪茄：“乖，把租房合同和房东房产证发我法务审核一下”',
        sub: '降维打击鉴捞男｜检定：道心或淋力',
        tag: '精准验捞',
        check: { stat: 'san', dc: 48, talentBonus: ['radar'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '一提法务审核，弟弟三秒钟内把语音全撤回并把你拉黑了！你淡定抿了口单一麦芽威士忌：想在老江湖这儿空手套白狼，再回去练十年吧！',
              delta: { clout: 12, san: 14, diva: 10 },
              vfx: 'crit',
              stamp: '🥃 鉴捞宗师',
            };
          }
          return {
            text: '结果人家真发来了正规合同和学校证明，原来真是个窘迫又老实的大学生！你一时愧疚直接转了两万帮他渡过难关，收获一枚死心塌地的小忠犬。',
            delta: { clout: -6, san: 14, face: 4 },
            setFlags: { love_points: (s.flags.love_points || 0) + 1 },
          };
        },
      },
      {
        label: '“一万八小意思，今晚过来陪我喝杯酒，情绪价值给满就行”',
        sub: '资本玩家的洒脱｜花点小钱换快乐',
        tag: '千金买笑',
        resolve() {
          return {
            text: '成年人各取所需，你看得极透彻。这笔钱买来整整一个月的顶级甜言蜜语和贴心陪伴，比买基金稳多了。',
            delta: { clout: -8, wild: 12, san: 8, face: 4 },
          };
        },
      },
    ],
  },

  // ==================== 4 个高能日常 / R级风控事件 ====================
  {
    id: 'ev_extra_ghosting',
    acts: [1, 2],
    weight: 16,
    category: 'general',
    meta: {
      distance: '1.8km',
      status: '已读不回第 7 天',
      profile: '上周还叫你“心肝宝贝”',
      badge: '已读不回',
      location: '深夜两点 · 微信置顶框',
    },
    title: '世纪悬案：聊得火热的帅哥突然人间蒸发！',
    body: '上周还每天跟你早安晚安、规划一起去北海道看雪的天菜，前天发完一句“我去洗个澡”就彻底失联！你点开小蓝一看——他距离 1.8km，状态赫然显示：【刚刚活跃】！好家伙，洗了四十八小时澡是准备泡发自己吗？',
    choices: [
      {
        label: '不内耗不追问，立刻取消置顶并把聊天记录一键清空！',
        sub: '顶级情绪自控｜稳涨道心与天菜气场',
        tag: '果断止损',
        resolve() {
          return {
            text: '你连拉黑都懒得拉黑，直接把这人当赛博尘埃扫进回收站。第二天神清气爽换了张新头像，结果他半个月后又跑来点赞——你连眼皮都懒得抬！',
            delta: { san: 14, diva: 8, face: 4 },
            vfx: 'crit',
            stamp: '🧊 绝不内耗',
          };
        },
      },
      {
        label: '发去一句阴阳淋语：“宝贝这澡洗了两天，是掉进下水道了吗？”',
        sub: '爽一把再拉黑｜涨淋力',
        tag: '淋语送终',
        resolve() {
          return {
            text: '发完立刻拉黑一条龙，虽然没改变结局，但那股憋在胸口的恶气瞬间疏通，今晚睡觉香得像婴儿！',
            delta: { diva: 10, san: 6 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_extra_wild_afterparty',
    acts: [2, 3],
    weight: 22,
    category: 'wild',
    condition: (s) => s.wild >= 48,
    meta: {
      distance: '0.02km',
      status: '凌晨 04:30',
      profile: '顶楼复式 · 私人 After Party',
      badge: '高浪值触发',
      location: '市中心高空复式豪宅',
    },
    title: '【高浪值警报】顶楼私人 After Party 的失控边缘',
    body: '浪值飙升让你收到了圈内极隐秘的凌晨四点顶楼 After Party 邀请函。推门进去灯光迷离、音乐迷幻，满屋子半裸天菜正在玩大尺度真心话大冒险，有人递来一杯颜色可疑的“特调快乐水”笑眯眯劝你一口闷。',
    choices: [
      {
        label: '绝不碰来路不明的饮料！只拿未开封罐装苏打水，优雅社交收割顶级人脉',
        sub: '守住底线与小红盾｜高安全收益',
        tag: '守住底线',
        resolve() {
          return {
            text: '你牢记圈内安全第一铁律——再浪也绝不碰任何陌生饮料与违禁品！你的清醒克制反而让屋里真正有头有脸的大佬高看一眼，顺手拿下顶级资源。',
            delta: { clout: 12, san: 12, face: 6, wild: -6 },
            shield: '安全铁律',
            vfx: 'shield',
            stamp: '🛡️ 清醒玩家',
            tagsAdd: ['安全模范'],
          };
        },
      },
      {
        label: '把气氛玩到极致，但只玩纯拼酒和脱口秀大冒险！',
        sub: '高浪值博弈｜检定：道心或淋力',
        tag: '狂欢控场',
        check: { stat: 'diva', dc: 58, talentBonus: ['blackout_king', 'time_lord'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你靠满嘴R级冷笑话和无敌酒量反客为主，直接接管全场麦克风！天亮散场时全屋帅哥抢着加你微信求二番战。',
              delta: { diva: 14, wild: 14, face: 8, clout: 8 },
              vfx: 'crit',
              stamp: '🔥 午夜控场王',
            };
          }
          return {
            text: '玩嗨了喝断片，醒来发现被损友拍了一堆抱柱子热舞的黑历史视频发在小群里，羞得你一周不敢点开微信！',
            delta: { san: -16, wild: 12 },
            vfx: 'disaster',
            stamp: '📹 黑历史流出',
          };
        },
      },
    ],
  },

  {
    id: 'ev_extra_bring_roommate_home',
    acts: [2, 3],
    weight: 18,
    category: 'general',
    meta: {
      distance: '老家饭桌',
      status: '春节大戏',
      profile: '“妈，这是我合租五年的好室友”',
      badge: '家庭试探',
      location: '父母家 · 除夕年夜饭',
    },
    title: '带“好室友”回家过年：爸妈眼神里的心照不宣',
    body: '过年回家，你实在放不下独自在异乡的伴侣（或铁杆男闺蜜），索性以“合租好哥们”的名义带他回家吃年夜饭。结果吃饭时他下意识熟练地帮你挑光鱼刺、顺手给你剥好虾放进碗里——爸妈举着筷子对视了一眼，气氛瞬间微妙得像悬疑片！',
    choices: [
      {
        label: '大方笑着接过虾：“妈，他在外面平时就这样照顾我，挺好的对吧？”',
        sub: '温柔试探柜门｜检定：道心（一线开明独生子必胜）',
        tag: '温柔破冰',
        bypass: (s) => (s.talents.includes('open_family') || s.closet === '全网出柜' ? { mode: 'talent', label: '家庭温情护体' } : null),
        check: { stat: 'san', dc: 55 },
        resolve(s, out) {
          if (out === 'bypass' || out === 'success' || out === 'crit') {
            return {
              text: '沉默了五秒，你妈突然笑着给“好室友”夹了块最大最肥的红烧肉：“来，小伙子多吃点，以后家里水电费、换季衣服就麻烦你多照看着他了。”——有些爱不用大喊大叫，一顿年夜饭便已心照不宣！',
              delta: { san: 20, clout: 6 },
              closet: '半出柜',
              vfx: 'crit',
              stamp: '🧧 温柔接纳',
              setFlags: { love_points: (s.flags.love_points || 0) + 2 },
              highlight: '年夜饭桌上一碗挑好刺的鱼让父母温柔看破不说破，收获无声祝福',
            };
          }
          return {
            text: '你爸猛咳了两声强行转移话题问你们啥时候买房娶媳妇，饭桌气氛有点僵，但至少没当场翻脸。',
            delta: { san: -6, diva: 4 },
          };
        },
      },
      {
        label: '赶紧打哈哈圆场：“哈哈哥们手艺好，练出来准备追姑娘的！”',
        sub: '深柜保稳｜稳妥不翻车',
        tag: '安全圆场',
        resolve() {
          return {
            text: '你俩默契演完“铁血社会主义兄弟情”，吃完年夜饭溜出去放烟花，在夜空下悄悄牵了一秒钟手。',
            delta: { san: 8, diva: 4 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_extra_podcast_talkshow',
    acts: [3],
    weight: 18,
    category: 'general',
    meta: {
      distance: '播客录影棚',
      status: '午夜脱口秀',
      profile: '100W 播放量爆款单集',
      badge: '圈内名人',
      location: '独立播客录音间',
    },
    title: '受邀上深夜播客讲《中国通讯录二十年观察》',
    body: '经历过大风大浪的你，被一档超火的都市情感播客邀请做匿名嘉宾，分享你从 18 岁到中年的一路荒诞奇遇——从撞号亚朵到宋干节暗房，从形婚剧本到急诊小红盾。主持人笑到拍桌：“这期播出去肯定全网爆火！”',
    choices: [
      {
        label: '金句频出讲满两小时！既抖满地狱笑话，也真诚科普小红盾与自爱',
        sub: '喜剧与格局拉满｜全维大涨',
        tag: '年度爆款',
        resolve() {
          return {
            text: '播客上线三天冲上小宇宙总榜第一！听众们在评论区一边笑到捶床一边泪目：“谢谢你，原来我不是一个人在这座城市跌跌撞撞。”你的江湖声望彻底封神！',
            delta: { diva: 14, clout: 12, san: 16, face: 4 },
            vfx: 'crit',
            stamp: '🎙️ 封神播客',
            tagsAdd: ['全城嘴替'],
            highlight: '做客顶流播客畅谈通讯录二十年沉浮，单集空降热榜第一',
          };
        },
      },
      {
        label: '只聊最劲爆的抓马八卦，把前任们的奇葩事迹化成匿名段子！',
        sub: '纯享毒舌脱口秀｜淋力暴涨',
        tag: '地狱笑话',
        resolve() {
          return {
            text: '节目笑点密集到每十秒一个爆梗，听说有三个前任听完连夜对号入座气到失眠，你喝着冰美式深藏功与名！',
            delta: { diva: 18, clout: 8, wild: 6, san: 6 },
          };
        },
      },
    ],
  },
];
