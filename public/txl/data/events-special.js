// public/txl/data/events-special.js
// 物种专属事件（CD/娘/奶狗/蜘蛛/土直/女巨人/亚逼/熊/大猪/黑皮/猴/竹节虫/狒狒/体育生/名媛/爹系）
// + 型号专属事件（未知【觉醒之夜】、Side【只要贴贴不准越界】、纯1、0.5）
// + 6 大物种进化/退化变异事件
// + 4 条多回合连锁短剧情线（直男秘恋 / 开放式互卷 / 形婚史密斯夫妇 / 小红书擦边网红）

export const SPECIAL_EVENTS = [
  // ==================== 型号专属事件 ====================
  {
    id: 'ev_role_awaken',
    acts: [1, 2],
    weight: 95,
    category: 'role',
    condition: (s) => s.role === 'unknown' && s.turn >= 3,
    meta: {
      distance: '0.00km',
      status: '命运分岔口',
      profile: '薛定谔的型号即将坍缩',
      badge: '型号觉醒',
      location: '暖黄台灯下的双人房间',
    },
    title: '【觉醒之夜】你的真实型号究竟是……',
    body: '终于迎来了人生真正意义上的亲密之夜！暖黄的灯光洒在床单上，眼前这位温柔又撩人的天菜附在你耳边轻声问：“宝贝，第一次别紧张……告诉我，今晚你想怎么来？”——这一刻，潜藏在你骨子里的真实型号彻底苏醒！',
    choices: [
      {
        label: '反手把他按进枕头：“别动，今晚听我的！”（定型为【纯 1】）',
        sub: '正式觉醒为【纯 1】｜天菜+10，成为濒危保护动物',
        tag: '觉醒 · 纯1',
        resolve() {
          return {
            text: '你骨子里的掌控欲瞬间点燃！动作利落又充满力量感，对方直接被你迷得眼神失焦。恭喜，通讯录濒危物种【纯 1】家族喜添猛将！',
            delta: { face: 10, clout: 4, wild: 8, san: 6 },
            roleTo: 'top',
            vfx: 'awaken',
            stamp: '⚡ 觉醒：纯 1',
            highlight: '在【觉醒之夜】霸气反客为主，正式定型为稀缺纯 1',
          };
        },
      },
      {
        label: '勾住他脖颈把头埋进胸口：“你主动嘛，人家听你的~”（定型为【绝世大 0】）',
        sub: '正式觉醒为【绝世大 0】｜淋力+14，解锁大0成长光环',
        tag: '觉醒 · 绝世大0',
        resolve() {
          return {
            text: '你瞬间悟透了撒娇与被偏爱的奥义，灵魂像烟花一样炸开！恭喜，你正式加入最卷但也最会活出风采的【绝世大 0】阵营！',
            delta: { diva: 14, face: 6, wild: 8, san: 6 },
            roleTo: 'bottom',
            vfx: 'awaken',
            stamp: '💖 觉醒：绝世大 0',
            highlight: '在【觉醒之夜】彻底释放天性，正式定型为绝世大 0',
          };
        },
      },
      {
        label: '神秘一笑：“小孩子才做选择，咱俩轮流来！”（定型为【0.5】）',
        sub: '正式觉醒为【0.5】｜全能端水海王，双线通吃',
        tag: '觉醒 · 0.5',
        resolve() {
          return {
            text: '攻守易形只在一念之间，你竟双线都驾轻就熟！天亮时对方感叹遇见了传说中的全能端水大师。恭喜定型为【0.5】！',
            delta: { face: 6, diva: 6, clout: 4, wild: 10, san: 6 },
            roleTo: 'vers',
            vfx: 'awaken',
            stamp: '☯️ 觉醒：全能 0.5',
            highlight: '在【觉醒之夜】攻守兼备，正式定型为端水海王 0.5',
          };
        },
      },
      {
        label: '拉过被子紧紧抱住他：“光这样贴贴亲亲就超级幸福了！”（定型为【Side】）',
        sub: '正式觉醒为【Side】｜道心+16，免疫撞号与高危翻车',
        tag: '觉醒 · Side',
        resolve() {
          return {
            text: '你发现比起剧烈折腾，肌肤相贴、亲吻耳廓和相拥入眠才是最让你心动的安全感！对方也温柔地抱紧了你。恭喜定型为纯爱边缘党【Side】！',
            delta: { san: 16, face: 4, diva: 4, wild: -6 },
            roleTo: 'side',
            vfx: 'awaken',
            stamp: '🧸 觉醒：纯爱 Side',
            tagsAdd: ['贴贴纯爱'],
            highlight: '在【觉醒之夜】遵从内心，正式定型为贴贴纯爱 Side',
          };
        },
      },
    ],
  },

  {
    id: 'ev_role_side_cuddle',
    acts: [1, 2, 3],
    weight: 42,
    category: 'role',
    condition: (s) => s.role === 'side',
    meta: {
      distance: '0.00km',
      status: '贴贴进行时',
      profile: '184 / 78 / 猴急猛男',
      badge: 'Side 专属',
      location: '温馨公寓 · 沙发电影夜',
    },
    title: '【Side 专属】只要贴贴，绝不越界！',
    body: '你提前在主页用三行感叹号写明“纯 Side！只亲亲抱抱蹭蹭贴贴，坚决不走最后一步”。结果电影看到一半，这位号称“我都尊重你”的猴急炮友突然手不老实往下滑，还试图掏出润滑剂：“宝贝，来都来了，稍微试一下嘛~”',
    choices: [
      {
        label: '一巴掌拍开他的爪子，冷笑：“看不懂中国字就去挂眼科，出门左转！”',
        sub: '捍卫贴贴底线｜淋力与道心暴涨',
        tag: '捍卫边界',
        resolve() {
          return {
            text: '对方被你硬核的气场震住，灰溜溜提着裤子走人，出门前还不服气把你拉黑了。你点开外卖美美吃着烤串发了条小红书吐槽，竟吸引来三位优质纯爱 Side 主动私信求认识！',
            delta: { san: 14, diva: 12, wild: -6 },
            vfx: 'shield',
            stamp: '🧸 纯爱铁律',
            tagsAdd: ['贴贴纯爱'],
            setFlags: { side_triumph: true, love_points: 1 },
            highlight: '当场轰走试图越界的猴急炮友，捍卫 Side 贴贴尊严反吸纯爱粉丝',
          };
        },
      },
      {
        label: '用极致温柔的蹭蹭与吻技把他拿捏得服服帖帖，证明不越界也能上天！',
        sub: '技术流纯爱大师｜检定：天菜度 + 贴贴光环',
        tag: '贴贴宗师',
        check: { stat: 'face', dc: 52, talentBonus: ['cuddle_aura', 'gifted'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '半小时后，刚才还猴急的猛男彻底沦陷在你的贴贴大法里，靠在你怀里喃喃自语：“原来只拥抱亲吻也能这么上头……我以前都白活了！”你成功感化一人入教！',
              delta: { face: 10, san: 14, diva: 8 },
              vfx: 'crit',
              stamp: '✨ 贴贴封神',
              tagsAdd: ['贴贴纯爱'],
              setFlags: { side_triumph: true, love_points: 2 },
              highlight: '靠顶级贴贴技术把猴急炮友感化成忠实 Side 信徒',
            };
          }
          return {
            text: '对方依然执着于“最后一步”，闹得不欢而散还拉黑了你。你叹口气感叹：找个真正懂 Side 的人，比中彩票还难啊。',
            delta: { san: -8, diva: 6 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_role_top_bill',
    acts: [1, 2],
    weight: 30,
    category: 'role',
    condition: (s) => s.role === 'top',
    meta: {
      distance: '0.02km',
      status: '99+ 未读红点',
      profile: '挑剔精装大0 × 3',
      badge: '纯1专属',
      location: '黑珍珠法餐厅',
    },
    title: '【纯 1 专属】濒危动物的买单修罗场',
    body: '仗着稀缺纯 1 身份，你约了一位极品颜值的精装大 0 吃晚饭。结果他一坐下就熟练点了一瓶三千八的香槟和两份鱼子酱，边拍九宫格边娇嗔：“哥哥，像你这么帅的纯 1，肯定不会跟人家提 AA 吧？”',
    choices: [
      {
        label: '淡定一笑：“这顿我请，不过今晚吃完记得帮我付酒店套房哦~”',
        sub: '四两拨千斤反杀｜检定：淋力',
        tag: '反客为主',
        check: { stat: 'diva', dc: 50, talentBonus: ['radar', 'time_lord'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '他愣了两秒，发现你段位比他还高，不仅没生气反而觉得你又坏又迷人，最后主动 AA 了餐费还真订了江景套房！',
              delta: { diva: 10, clout: 8, face: 6, wild: 8 },
              vfx: 'crit',
              stamp: '👑 纯1拿捏',
            };
          }
          return {
            text: '他当场翻脸说你“下头抠门”，发了条朋友圈阴阳“现在的1真是一代不如一代”。你默默结完账把餐盒打包回家喂猫。',
            delta: { clout: -10, san: -8, diva: 4 },
          };
        },
      },
      {
        label: '豪爽买单！“没问题，纯 1 的排面不能输”',
        sub: '花钱买天菜｜扣名媛换天菜与浪值',
        tag: '霸总排面',
        resolve() {
          return {
            text: '你刷卡干脆利落，当晚他全程把你夸成全城第一天菜，体验拉满——就是月底看信用卡账单时眼角抽搐了一下。',
            delta: { clout: -12, face: 8, wild: 10, san: 4 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_role_vers_debate',
    acts: [1, 2],
    weight: 30,
    category: 'role',
    condition: (s) => s.role === 'vers',
    meta: {
      distance: '0.00km',
      status: '陷入僵局',
      profile: '对方也是 0.5',
      badge: '0.5 专属',
      location: '橘子水晶酒店大床',
    },
    title: '【0.5 专属】今晚到底谁当 1 的哲学辩论',
    body: '两个端水海王 0.5 凑到了一起！气氛都烘托到九十九度了，结果临门一脚谁也不想先当 0，又谁都想体验被伺候。你们赤诚相对坐在床上，开启了一场长达四十分钟的“今晚谁当 1”深度辩论赛。',
    choices: [
      {
        label: '三局两胜石头剪刀布！输的人先上，下半场互换！',
        sub: '公平双赢｜检定：浪值',
        tag: '轮流坐庄',
        resolve() {
          return {
            text: '石头剪刀布定乾坤！结果双方互换后都解锁了全新体验，从半夜折腾到第二天退房时间，双双给出了五星满分好评！',
            delta: { wild: 12, face: 6, san: 10, diva: 4 },
            vfx: 'crit',
            stamp: '✌️ 端水大师',
          };
        },
      },
      {
        label: '靠嘴炮强行论证“我今天健身练腿了，只能躺赢”',
        sub: '嘴强王者｜检定：淋力',
        tag: '辩论偷懒',
        check: { stat: 'diva', dc: 52 },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '对方居然被你的肌肉恢复生理学讲得一愣一愣的，心甘情愿扛起了今晚的主力重任！',
              delta: { diva: 10, san: 8, wild: 6 },
            };
          }
          return {
            text: '他立刻反击：“巧了，我今天练的臀！”两人互不相让，最后笑场改成一起点小龙虾。',
            delta: { san: 6, diva: 6 },
          };
        },
      },
    ],
  },

  // ==================== 物种专属高能事件 ====================
  {
    id: 'ev_sp_cd_party',
    acts: [1, 2, 3],
    weight: 46,
    category: 'species',
    condition: (s) => s.species === 'cd',
    meta: {
      distance: '0.01km',
      status: '午夜变装趴',
      profile: '十厘米红底高跟 · 全妆封神',
      badge: 'CD 专属',
      location: '地下秘密变装俱乐部',
    },
    title: '【CD 专属】暗夜女王登台，台下惊现部门男同事！',
    body: '今晚是你筹备了一个月的秘密变装大秀！戴上波浪长假发、画完烟熏猫眼、踩上十厘米红底高跟鞋的那一刻，镜子里的绝世大美女连你自己都移不开眼。刚走到后台准备压轴走秀，你透过幕布缝隙赫然看见台下第一排举着手机狂拍的——竟然是平时在公司坐你隔壁工位的直男程序员老王！',
    choices: [
      {
        label: '怕什么！全妆换头术亲妈都不认，老娘直接走下去对他抛个媚眼！',
        sub: '双面女王降维打击｜检定：淋力（变装妆造神手必杀）',
        tag: '女王封神',
        bypass: (s) => (s.talents.includes('drag_makeup') ? { mode: 'talent', label: '变装妆造神手' } : null),
        check: { stat: 'diva', dc: 54 },
        resolve(s, out) {
          if (out === 'bypass' || out === 'success' || out === 'crit') {
            return {
              text: '你踩着鼓点魅惑登场，故意弯腰对老王吹了口气。老王脸红到耳根，周一上班还疯狂向你安利：“哥们我周末见了个神仙大美女，比明星还绝！”——你端着保温杯深藏功与名，当晚走秀视频还在圈内封神！',
              delta: { face: 14, diva: 16, clout: 10, san: 10, wild: 10 },
              vfx: 'crit',
              stamp: '👑 变装女王',
              tagsAdd: ['变装女王'],
              setFlags: { drag_legend: true },
              highlight: '地下变装趴全妆艳压全场，还顺手把隔壁直男同事迷得神魂颠倒',
            };
          }
          return {
            text: '你一时心虚走台步踩滑了高跟鞋，情急之下吼了一句平时在工位骂需求方时的原声粗口！老王举着的手机当场掉进了冰桶里……',
            delta: { san: -18, diva: 6, wild: 8 },
            vfx: 'disaster',
            stamp: '👠 原声暴露',
            tagsAdd: ['社死传说'],
          };
        },
      },
      {
        label: '加戴一副暗黑蕾丝面具，神秘氛围感拉满继续登台！',
        sub: '稳妥保秘密｜稳定涨天菜与淋力',
        tag: '神秘蒙面',
        resolve() {
          return {
            text: '蕾丝面具非但没减分，反而多了几分禁欲神秘感！你安全拿下全场最佳人气奖，老王在台下疯狂打赏都没认出你是谁。',
            delta: { face: 10, diva: 12, clout: 8, san: 8 },
            vfx: 'crit',
            stamp: '🎭 蒙面女王',
            tagsAdd: ['变装女王'],
            setFlags: { drag_legend: true },
          };
        },
      },
    ],
  },

  {
    id: 'ev_sp_fem_slay',
    acts: [1, 2, 3],
    weight: 46,
    category: 'species',
    condition: (s) => s.species === 'fem',
    meta: {
      distance: '0.35km',
      status: '私信挑衅',
      profile: '“只找不娘、阳刚直男感”',
      badge: '娘 专属',
      location: '小蓝聊天框',
    },
    title: '【娘 专属】反杀“只找不娘”软件恐娘怪',
    body: '你压根没招惹他，结果一个顶着十级美颜蛇精脸、自我介绍写着“只找不娘、讨厌母0”的软件怪主动点进你主页，发来一句阴阳怪气的私信：“你好娘哦，能不能阳刚一点？真给咱们圈丢人。”',
    choices: [
      {
        label: '兰花指一翘，开启【本质骑士】十级淋语核弹轰炸！',
        sub: '娘被动暴击 +35%｜彻底教他做人',
        tag: '淋语核弹',
        bypass: () => ({ mode: 'species', label: '本质骑士 · 恐娘专杀' }),
        resolve() {
          return {
            text: '你三秒发去一条语音加三段绝杀文案：“哟，这位把美颜开到门框都弯成蚊香的‘阳刚男子汉’，先去查查自己资料里那 172 虚报了多少厘米吧！老娘明着骚都比你躲在柜里装直男体面一万倍！”对面气到语无伦次直接注销小号，截图发上小红书喜提十万赞！',
            delta: { diva: 18, clout: 10, san: 14 },
            vfx: 'crit',
            stamp: '💅 专杀恐娘怪',
            tagsAdd: ['本质骑士', '全城嘴替'],
            highlight: '三句话把“只找不娘”软件怪喷到注销账号，小红书喜提十万赞',
          };
        },
      },
      {
        label: '反手截图挂朋友圈：“姐妹们，帮我鉴鉴这位阳刚直男的粉底色号”',
        sub: '群众路线｜涨名媛与淋力',
        tag: '全网鉴茶',
        resolve() {
          return {
            text: '评论区瞬间变成大型喜剧现场，大家扒出他上周还在女团舞房跳《爱你》比谁都妖娆！你的道心与快乐值直接爆表。',
            delta: { diva: 14, san: 12, clout: 6 },
            vfx: 'crit',
            stamp: '😂 阳刚现形记',
          };
        },
      },
    ],
  },

  {
    id: 'ev_sp_puppy_sugar',
    acts: [1, 2],
    weight: 46,
    category: 'species',
    condition: (s) => s.species === 'puppy',
    meta: {
      distance: '0.05km',
      status: '眼里有光',
      profile: '多金爹系 & 暖男大熊同时在线',
      badge: '奶狗 专属',
      location: '恒隆广场奢侈品区',
    },
    title: '【奶狗 专属】拿捏爹系与大熊，合法爆金币！',
    body: '周末逛街，你只是对着橱窗里的最新款外套轻轻叹了口气，眨着湿漉漉的大眼睛说了一句“真好看，不过我实习工资买不起啦~”。身旁陪你逛街的多金爹系瞬间眼神融化，二话不说掏出黑卡：“包起来！顺便把你下季度的房租也转你。”',
    choices: [
      {
        label: '甜甜扑进怀里夸他“哥哥最好了”，顺便要个大厂实习内推！',
        sub: '名媛与前途双赢｜奶狗被动超高胜率',
        tag: '顶级爆金币',
        check: { stat: 'face', dc: 44, talentBonus: ['sugar_magnet'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你不仅收下限量外套和生活费，还顺理成章拿到了头部大厂核心部门内推！别人以为你在吃软饭，其实你在用青春税完成原始资本积累。',
              delta: { clout: 20, face: 6, san: 8, diva: 6 },
              vfx: 'crit',
              stamp: '🐶 爆金币封神',
              tagsAdd: ['软饭硬吃'],
              setFlags: { sugar_king: true },
              highlight: '靠湿漉漉的眼神拿捏多金爹系，外套、房租与大厂内推三丰收',
            };
          }
          return {
            text: '结果正巧撞见同样追你的暖男大熊提着奶茶路过，两大金主在恒隆门口四目相对，大型修罗场当场引爆！',
            delta: { clout: 8, san: -10, wild: 10 },
            vfx: 'disaster',
            stamp: '⚡ 金主撞车',
          };
        },
      },
      {
        label: '只要一顿大餐拒绝贵重礼物：“哥哥陪我就够啦，贵重东西我不好意思收”',
        sub: '以退为进纯爱杀｜道心大涨',
        tag: '纯爱杀伤',
        resolve() {
          return {
            text: '这招欲擒故纵直接把爹系拿捏得死死的！他感动得觉得你“出淤泥而不染”，反手直接给你转了一笔创业基金还绝不干涉你的自由。',
            delta: { clout: 14, san: 14, face: 4 },
            vfx: 'crit',
            stamp: '💘 欲擒故纵',
            setFlags: { sugar_king: true, love_points: 1 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_sp_spider_catfish',
    acts: [1, 2],
    weight: 46,
    category: 'species',
    condition: (s) => s.species === 'spider',
    meta: {
      distance: '0.01km',
      status: '见光死警报',
      profile: '线上薄肌男神 · 线下小肚腩',
      badge: '蜘蛛 专属',
      location: '灯光昏暗的爵士清吧',
    },
    title: '【蜘蛛 专属】光影诈骗师的线下保卫战',
    body: '你靠着凌晨一点侧躺吸腹+顶光阴影拍出的神级“薄肌照”，成功钓到了全城顶级颜值天菜奔现！结果刚坐下聊完两杯酒，天菜突然提议：“这里太暗看不清你，要不我们去旁边亮堂的餐厅吃夜宵，或者直接回酒店？”——糟糕，你刚喝完两大杯啤酒，小肚腩已经快绷不住衬衫第二颗扣子了！',
    choices: [
      {
        label: '全程核心死死吸腹、坚持把战局锁死在昏暗情调灯光下！',
        sub: '光影魔术硬控｜检定：淋力',
        tag: '光学诈骗',
        check: { stat: 'diva', dc: 52, talentBonus: ['time_lord'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你凭借超凡的呼吸控制与精准的45度角走位，硬是靠聊天气场和氛围感把天菜迷得神魂颠倒！离开时他夸你“又瘦又有故事感”，你走出大门才敢长呼一口气。',
              delta: { face: 8, diva: 10, wild: 8, san: 4 },
              vfx: 'crit',
              stamp: '🕷️ 影帝级控光',
              highlight: '全程吸腹两小时在昏暗清吧完成史诗级光影诈骗并拿下天菜',
            };
          }
          return {
            text: '笑得太开心忘吸气，“啪”的一声衬衫扣子崩飞砸进了冰桶！天菜盯着你圆润的肚子陷入了深深的哲学沉思，当晚喜提经典“见光死”成就。',
            delta: { san: -14, face: -4, diva: 6 },
            vfx: 'disaster',
            stamp: '💥 见光死翻车',
            setFlags: { spider_shame: true },
          };
        },
      },
      {
        label: '大方拍拍肚子自黑：“线上精修图，线下真肚腩，不嫌弃咱就吃烤肉！”',
        sub: '反差幽默破局｜可能触发健身进化前置',
        tag: '坦诚自黑',
        resolve(s) {
          return {
            text: '天菜居然噗嗤笑出声：“哈哈哈哈你挺真实，比那些假装自律的名媛可爱多了！”那顿烤肉吃得格外香，你也暗暗决定下周开始办健身卡。',
            delta: { san: 12, diva: 8 },
            setFlags: { gym_progress: (s.flags.gym_progress || 0) + 1 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_sp_country_slay',
    acts: [1, 2, 3],
    weight: 46,
    category: 'species',
    condition: (s) => s.species === 'country',
    meta: {
      distance: '0.03km',
      status: '野味降维打击',
      profile: '三十块白背心 + 人字拖',
      badge: '土直 专属',
      location: '上海巨富长 · 网红咖啡馆门外',
    },
    title: '【土直 专属】县城工地穿搭反杀上海精装名媛',
    body: '你穿着三十块钱的纯棉背心、黑色大裤衩，骑着共享单车路过巨富长网红咖啡馆买冰红茶。浑身汗味混合着阳光晒过的荷尔蒙，结果露天座里一排穿三万块始祖鸟、喷着孤儿怨香水的顶级名媛瞬间集体失语，其中最傲娇的那个红着脸追出来：“帅哥……能加个微信吗？我请你喝 288 的手冲！”',
    choices: [
      {
        label: '抹一把汗咧嘴一笑：“手冲太苦，不如哥带你去巷口吃三十块炒粉？”',
        sub: '土直被动核爆特攻｜名媛力与天菜双收',
        tag: '野味绝杀',
        bypass: () => ({ mode: 'species', label: '土直 · 野味特攻' }),
        resolve() {
          return {
            text: '这一句朴实无华的炒粉邀请直接把精装名媛击穿到原地融化！当晚他坐在塑料凳上吃着地沟油炒粉发朋友圈：“找到了最原始纯粹的爱。”从此心甘情愿给你买最新款手机还抢着替你洗袜子！',
            delta: { face: 12, clout: 16, san: 10, wild: 10 },
            vfx: 'crit',
            stamp: '🔧 野味核爆',
            tagsAdd: ['名媛收割机'],
            highlight: '穿着三十块背心大裤衩在巨富长靠一盘炒粉反杀顶级精装名媛',
          };
        },
      },
      {
        label: '“加微信行，但我这人直来直去，不玩你们城里那套弯弯绕”',
        sub: '稳健拿捏｜道心爆涨',
        tag: '铁血直球',
        resolve() {
          return {
            text: '越冷漠对方越上头！接下来的半个月，半个巨富长名媛圈都在打听“那个骑哈啰单车的野生寸头帅哥”是谁。',
            delta: { face: 10, san: 14, clout: 8 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_sp_giantess_clash',
    acts: [1, 2],
    weight: 46,
    category: 'species',
    condition: (s) => s.species === 'giantess',
    meta: {
      distance: '0.00km',
      status: '双开门反差现场',
      profile: '189 / 88 金刚芭比',
      badge: '女巨人 专属',
      location: '市中心酒店走廊',
    },
    title: '【女巨人 专属】188双开门被当成猛1的史诗撞号',
    body: '你那副宽过门框的 188 铁塔体格走到哪都是安全感核武。结果一位 172 的软萌小猴在酒吧一眼锁定你，满眼星星扑过来喊“老公抱抱”——等进了房间你夹着嗓子娇嗔一句“姐妹我其实怕疼，你能不能主动点呀”，对方当场瞳孔地震，手里的房卡啪嗒掉在地上！',
    choices: [
      {
        label: '一把把 172 小猴轻松公主抱起：“哎呀开玩笑的，今晚姐妹陪你追剧！”',
        sub: '反差萌核武｜物理免疫霸凌+全网圈粉',
        tag: '金刚芭比',
        resolve() {
          return {
            text: '小猴被你单手抱在怀里竟然瞬间安全感爆棚，虽然撞了号但彻底变成了你的头号脑残粉，出门谁敢惹你，你往那一站对方直接腿软道歉！',
            delta: { diva: 14, san: 14, face: 8 },
            vfx: 'clash',
            stamp: '🗽 反差核武',
            tagsAdd: ['姐妹团核心'],
            highlight: '188双开门女巨人单手公主抱撞号小猴，反差萌震碎三观',
          };
        },
      },
      {
        label: '绝不妥协！“188 怎么了？188 也有颗想被猛男壁咚的少女心！”',
        sub: '寻找 195 顶级猛1｜检定：天菜度',
        tag: '寻觅真命',
        check: { stat: 'face', dc: 54 },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你把这段经历发上小红书，当晚竟然真炸出一位 196 身高、力量举退役的超级猛 1 私信：“终于找到能接住我怀抱的宝贝了！”幸福来得太突然！',
              delta: { face: 10, san: 16, wild: 8 },
              vfx: 'crit',
              stamp: '💘 196 猛1降临',
              setFlags: { love_points: 2 },
            };
          }
          return {
            text: '找了一圈发现全城比你高还当 1 的人屈指可数，你感叹高处不胜寒，但心态依然硬核如铁。',
            delta: { san: 6, diva: 8 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_sp_alt_44kw',
    acts: [1, 2],
    weight: 44,
    category: 'species',
    condition: (s) => s.species === 'alt',
    meta: {
      distance: '0.00km',
      status: '138 BPM Techno',
      profile: '银白漂发 · 暗黑解构穿搭',
      badge: '亚逼 专属',
      location: '上海 44KW 地下舞池',
    },
    title: '【亚逼 专属】44KW 地下电音 × 西装爹系的奇幻碰撞',
    body: '凌晨三点的 44KW 烟雾缭绕，你顶着刚漂的霓虹绿寸头、挂着银色金属链条在频闪灯里独自精神美丽。突然，一位明显走错片场、穿着定制西装戴金丝眼镜的成熟爹系端着一杯金汤力看傻了眼，走过来大声问你：“小朋友，你这套穿搭很有先锋艺术感，我能请你喝一杯吗？”',
    choices: [
      {
        label: '拉着西装爹系冲进舞池正中央，教他什么是后现代自由！',
        sub: '亚逼×爹系高能反差｜收益翻倍',
        tag: '反差爆表',
        resolve() {
          return {
            text: '西装革履的精英大佬被你扯松领带拉进电子迷宫，彻底解放天性！散场后他成了你艺术展览的最大赞助人，还顺便承包了你一年的漂发基金。',
            delta: { clout: 16, diva: 12, wild: 14, face: 6 },
            vfx: 'crit',
            stamp: '⛓️ 精神美丽',
            tagsAdd: ['44KW常客'],
            highlight: '在 44KW 地下电音现场把西装爹系带进后现代美学大门',
          };
        },
      },
      {
        label: '高冷点评：“西装太资本主义了，除非你买下我画廊里的作品”',
        sub: '先锋态度｜检定：淋力',
        tag: '硬核艺术',
        check: { stat: 'diva', dc: 52 },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '他竟然真的一口买下了你三幅实验摄影作品！果然有钱人就吃你这套精神美丽。',
              delta: { clout: 18, diva: 10, san: 8 },
              vfx: 'crit',
              stamp: '🎨 艺术变现',
            };
          }
          return {
            text: '爹系尴尬地笑笑退出了舞池，倒是旁边一个同样打唇钉的酷哥过来夸你够拽，两人聊了一整晚地下音乐。',
            delta: { diva: 10, san: 6, wild: 8 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_sp_bear_chub_party',
    acts: [1, 2, 3],
    weight: 44,
    category: 'species',
    condition: (s) => s.species === 'bear' || s.species === 'chub',
    meta: {
      distance: '0.02km',
      status: '垂直赛道顶流',
      profile: '宽肩厚背 / 喜熊喜猪专属趴',
      badge: '熊/猪 专属',
      location: '精酿啤酒屋 · 熊猪年度大趴',
    },
    title: '【熊/大猪 专属】垂直顶流之夜：没人卷体脂的天堂！',
    body: '外面主圈还在为多吃两口碳水痛哭流涕，今晚的喜熊/喜猪垂直主题趴却是快乐的天堂！全屋都是毛茸茸的安全感、大杯冰精酿和爽朗笑声。你刚一推门，三个颜值超高的追熊/追猪瘦猴天菜立刻围上来抢着递酒：“天呐，你这体格和胡茬简直长在我审美点上！”',
    choices: [
      {
        label: '豪爽碰杯当场成为全场社交中心，享受垂直赛道的绝对偏爱！',
        sub: '熊圈结界/吨位护体主场｜全维大丰收',
        tag: '垂直顶流',
        resolve() {
          return {
            text: '什么容貌焦虑、什么白瘦幼内卷，在这里统统滚蛋！你喝得痛快聊得尽兴，一晚上收到七张主动递来的微信，道心和自信直接拉满！',
            delta: { face: 12, san: 16, clout: 8, wild: 10 },
            vfx: 'crit',
            stamp: '🐻 垂直顶流',
            setFlags: { love_points: 1 },
            highlight: '在喜熊喜猪垂直派对上享受众星捧月，彻底碾碎主圈容貌焦虑',
          };
        },
      },
      {
        label: '挑一位最温柔细心的铁粉坐角落吃烧烤，聊点走心的故事',
        sub: '高质量情感连接｜大幅增进真爱线',
        tag: '走心暖炉',
        resolve(s) {
          return {
            text: '你那无敌的情绪价值让对方当场红了眼眶，说在你身边第一次觉得不用伪装自己。这大概就是重磅男人的终极浪漫吧。',
            delta: { san: 18, face: 6, wild: -4 },
            setFlags: { love_points: (s.flags.love_points || 0) + 2 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_sp_tanned_magnet',
    acts: [1, 2],
    weight: 40,
    category: 'species',
    condition: (s) => s.species === 'tanned',
    meta: {
      distance: '0.08km',
      status: '天菜通货过载',
      profile: '古铜皮 + 白袜寸头',
      badge: '黑皮 专属',
      location: '美黑沙龙门口',
    },
    title: '【黑皮 专属】古铜白袜的烦恼：已婚直男与白嫖怪排队来袭',
    body: '刚照完美黑灯走出来，你一身小麦色健康光泽配上紧身白T，小蓝刚打开私信箱直接99+爆仓！翻开一看却哭笑不得：一半是问“免费约不约”的白嫖怪，另一半是头像放着风景照的已婚中年直男。',
    choices: [
      {
        label: '精准筛选顶配资源，白嫖怪统统一键拉黑！',
        sub: '硬通货定价权｜天菜与名媛双涨',
        tag: '精准收割',
        resolve() {
          return {
            text: '你把标准提得高高的，果然只引来了真正有品位、舍得投入的高质量天菜与品牌摄影师邀约，古铜硬通货的名号彻底打响！',
            delta: { face: 10, clout: 12, diva: 6 },
            vfx: 'crit',
            stamp: '🏾 天菜通货',
          };
        },
      },
      {
        label: '挑个看起来最靠谱的直男摄影师拍组付费古铜肌肉大片',
        sub: '把流量变现｜名媛力暴涨',
        tag: '靠脸恰米',
        resolve() {
          return {
            text: '大片一出直接卖爆健身补剂广告商单，还顺手让那位摄影师对着你的腹肌发了三天呆。',
            delta: { clout: 16, face: 8, wild: 4 },
          };
        },
      },
    ],
  },

  // ==================== 6 大局内物种进化 / 退化变异事件 ====================
  {
    id: 'ev_evolve_gym_beast',
    acts: [2],
    weight: 48,
    category: 'evolve',
    condition: (s) => ['monkey', 'spider', 'stick'].includes(s.species) && (s.face >= 58 || (s.flags.gym_progress || 0) >= 1) && !s.flags.evolved_once,
    meta: {
      distance: '基因突破',
      status: '狂练三年',
      profile: '蛋白粉 + 力量举 + 鸡胸肉',
      badge: '物种进化',
      location: '清晨六点 · 铁馆镜子前',
    },
    title: '【物种进化】瘦子逆袭！脱胎换骨的奇迹清晨',
    body: '受够了软件里的内卷与见光死嘲讽，你咬牙坚持了一千天力量训练、戒糖戒酒、吨吨灌蛋白粉。今天清晨洗完澡站在镜子前，你惊愕地发现：当年那个干瘪/小肚腩的自己彻底消失了，取而代之的是恐怖的肩腰比与炸裂线条！',
    choices: [
      {
        label: '继续冲大重量深蹲卧推，进化为【狒狒】（更衣室霸主）！',
        sub: '永久变更物种为【狒狒】｜天菜+16、道心+12',
        tag: '🧬 进化 · 狒狒',
        resolve() {
          return {
            text: '你把寸头一推、胸肌一抖，从此踏入力量举更衣室霸主行列！昔日对你已读不回的精装名媛，如今排队发来“哥哥求带练”！',
            delta: { face: 16, san: 12, wild: 8 },
            evolveTo: 'baboon',
            vfx: 'evolve',
            stamp: '🧬 进化：狒狒',
            tagsAdd: ['跨物种传奇'],
            setFlags: { evolved_once: true },
            highlight: '狂练三年实现史诗级逆袭，从原物种硬核进化为【狒狒】',
          };
        },
      },
      {
        label: '保留娇俏灵魂、拉满双开门身材，进化为【女巨人】（反差核武）！',
        sub: '永久变更物种为【女巨人】｜淋力+16、天菜+12',
        tag: '🧬 进化 · 女巨人',
        resolve() {
          return {
            text: '金刚芭比正式降临！你顶着双开门猛男体格配着兰花指和顶级淋语，成了全城最令人又爱又敬的反差核武！',
            delta: { face: 12, diva: 16, san: 10 },
            evolveTo: 'giantess',
            vfx: 'evolve',
            stamp: '🧬 进化：女巨人',
            tagsAdd: ['跨物种传奇'],
            setFlags: { evolved_once: true },
            highlight: '练成双开门金刚芭比，成功变异进化为【女巨人】',
          };
        },
      },
      {
        label: '拒绝大块头，保持精致原样就挺好',
        sub: '维持当前物种｜稳涨道心',
        tag: '保持初心',
        resolve() {
          return {
            text: '你满意地看着匀称的线条笑了笑：做自己最舒服的版本，没必要为了迎合审美去强行大变身。',
            delta: { face: 6, san: 10 },
            setFlags: { evolved_once: true },
          };
        },
      },
    ],
  },

  {
    id: 'ev_evolve_expiry_jock_puppy',
    acts: [2],
    weight: 60,
    category: 'evolve',
    condition: (s) => (s.species === 'jock' && s.age >= 27) || (s.species === 'puppy' && s.age >= 26),
    meta: {
      distance: '时间警报',
      status: '保质期检定',
      profile: '胶原蛋白 & 代谢率双降',
      badge: '物种危机',
      location: '生日蛋糕烛光前',
    },
    title: '【保质期大考】青春限定到期！转型还是退化？',
    body: '吹灭生日蜡烛的那一刻，残酷的圈内定律准时敲门！新一批 18 岁嫩弟弟像雨后春笋般霸占了小蓝首页，你的私信量明显回落，肚子上的肉开始变得格外顽固。如果现在没有足够的名媛力与资本护盘，强制物种变异一触即发！',
    choices: [
      {
        label: '用深厚名媛力与资本硬气转型为【爹系】（越老越吃香）！',
        sub: '需要名媛力 ≥ 55｜成功则进化为【爹系】免疫年龄焦虑',
        tag: '🧬 进阶 · 爹系',
        check: { stat: 'clout', dc: 55, talentBonus: ['sugar_magnet', 'socialite_body'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你换上定制西装与金丝眼镜，从被捧在手心的青春手办完美跃迁成掌控全局的成熟【爹系】！从今天起，时间彻底站到了你这边！',
              delta: { clout: 14, san: 16, face: 6 },
              evolveTo: 'daddy',
              vfx: 'evolve',
              stamp: '🧬 进阶：爹系',
              tagsAdd: ['跨物种传奇'],
              setFlags: { evolved_once: true },
              highlight: '在保质期大考中凭资本成功跃迁为【爹系】，彻底打破青春魔咒',
            };
          }
          return {
            text: '名媛力终究差了一口气，加上加班熬夜猛炫碳水，你的体态一路横向起飞——索性躺平蓄起胡茬，意外在喜熊圈开启了第二春，退化变异为【熊】！',
            delta: { san: 10, face: -4, clout: 2 },
            evolveTo: 'bear',
            vfx: 'evolve',
            stamp: '🧬 变异：熊',
            tagsAdd: ['跨物种传奇'],
            setFlags: { evolved_once: true },
            highlight: '保质期到期名媛力不足，干脆蓄胡转战喜熊赛道变异为【熊】',
          };
        },
      },
      {
        label: '彻底放弃身材内卷，拥抱火锅与快乐，变身【大猪】佛系称王！',
        sub: '主动变异为【大猪】｜道心+22，彻底免疫身材羞辱',
        tag: '🧬 变异 · 大猪',
        resolve() {
          return {
            text: '你一把扯掉健身房月卡，直奔九宫格老火锅！半年后你凭借饱满肉感与极度松弛的快乐灵魂，在喜猪垂直圈人气爆棚，活得比谁都通透！',
            delta: { san: 22, face: -6, diva: 6 },
            evolveTo: 'chub',
            vfx: 'evolve',
            stamp: '🧬 变异：大猪',
            tagsAdd: ['跨物种传奇'],
            setFlags: { evolved_once: true },
            highlight: '果断告别青春内卷，拥抱火锅快乐变异为喜猪顶流【大猪】',
          };
        },
      },
    ],
  },

  {
    id: 'ev_evolve_alt_kaogong',
    acts: [2, 3],
    weight: 50,
    category: 'evolve',
    condition: (s) => s.species === 'alt' && !s.flags.evolved_once,
    meta: {
      distance: '编制召唤',
      status: '上岸体检',
      profile: '漂发染黑 · 摘掉唇钉',
      badge: '物种变异',
      location: '政务大厅 · 优衣库试衣间',
    },
    title: '【物种变异】亚逼考公上岸：染黑头发穿回优衣库！',
    body: '地下电音蹦了五年，银行卡余额依然在四位数徘徊。某天你痛定思痛报了省考，居然真以笔试第一成功上岸！报到前夜，你站在理发店镜子前：一头引以为傲的紫粉漂发要染回纯黑，鼻环唇钉全要摘掉，衣柜换成了清一色优衣库基础款。',
    choices: [
      {
        label: '一剪刀剪回寸头！变异为【土直】体制内野生男神！',
        sub: '永久变更物种为【土直】｜道心+18、名媛+12，反杀名媛圈',
        tag: '🧬 变异 · 土直',
        resolve() {
          return {
            text: '奇迹发生了！当你顶着体制内黑寸头、穿着优衣库POLO衫提着保温杯下班时，以前嫌你太怪的精装名媛突然疯狂私信：“哥你好有禁欲编制野味！”——你正式变异为【土直】！',
            delta: { san: 18, clout: 12, face: 8, wild: -8 },
            evolveTo: 'country',
            vfx: 'evolve',
            stamp: '🧬 变异：土直',
            tagsAdd: ['跨物种传奇'],
            setFlags: { evolved_once: true },
            highlight: '44KW亚逼考公上岸染黑寸头，意外变异为体制内【土直】反杀名媛',
          };
        },
      },
      {
        label: '拒绝被规训！放弃编制继续做午夜自由【亚逼】',
        sub: '坚守亚文化信仰｜淋力与浪值拉满',
        tag: '永不低头',
        resolve() {
          return {
            text: '你把准考证折成纸飞机扔出窗外，重新漂了一头荧光银蓝！艺术与自由比铁饭碗更重要。',
            delta: { diva: 14, wild: 12, san: 6, clout: -4 },
            setFlags: { evolved_once: true },
          };
        },
      },
    ],
  },

  {
    id: 'ev_evolve_socialite_bankrupt',
    acts: [2, 3],
    weight: 48,
    category: 'evolve',
    condition: (s) => s.species === 'socialite' && !s.flags.evolved_once,
    meta: {
      distance: '账单炸雷',
      status: '花呗逾期',
      profile: '拼单帝国崩塌边缘',
      badge: '物种变异',
      location: '十平米合租次卧',
    },
    title: '【物种变异】拼单名媛破产黑化夜！',
    body: '为了维持精装朋友圈，你连续两年透支信用卡拼宝格丽下午茶、租始祖鸟拍雪山大片。今晚短信连环轰炸账单逾期，刚认识的假富二代也拉黑跑路了。望着一屋子高仿包装盒，你面临灵魂重塑。',
    choices: [
      {
        label: '彻底黑化摘下虚伪面具！变异为毒舌【娘】（本质骑士嘴替）',
        sub: '永久变更物种为【娘】｜淋力+22、道心+12，专撕假名媛',
        tag: '🧬 变异 · 毒舌老姐妹',
        resolve() {
          return {
            text: '你一把烧掉假高奢纸袋，打开小红书发了一篇《深扒我拼单装逼两年的血泪黑幕》！泼天流量瞬间砸下来，你彻底黑化成最真实辛辣的毒舌老姐妹【娘】，靠骂假名媛把债全还清了！',
            delta: { diva: 22, san: 12, clout: 10 },
            evolveTo: 'fem',
            vfx: 'evolve',
            stamp: '🧬 变异：毒舌本质骑士',
            tagsAdd: ['跨物种传奇', '全城嘴替'],
            setFlags: { evolved_once: true },
            highlight: '拼单帝国崩塌后彻底黑化，变异为毒舌【娘】靠扒圈内黑幕逆袭还债',
          };
        },
      },
      {
        label: '痛改前非老实打工攒钱，保留名媛身份脚踏实地翻身',
        sub: '务实自救｜稳定回血',
        tag: '务实翻身',
        resolve() {
          return {
            text: '你卸载了所有消费主义陷阱软件，花一年时间还清债务，真正活出了属于自己的体面。',
            delta: { clout: 6, san: 12 },
            setFlags: { evolved_once: true },
          };
        },
      },
    ],
  },

  {
    id: 'ev_evolve_drag_awaken',
    acts: [2, 3],
    weight: 34,
    category: 'evolve',
    condition: (s) => s.species !== 'cd' && (s.diva >= 62 || s.talents.includes('drag_makeup')) && !s.flags.evolved_once,
    meta: {
      distance: '万圣节之夜',
      status: '化妆镜奇遇',
      profile: '假发 · 眼线 · 闪耀亮片',
      badge: '物种觉醒',
      location: '化妆间 · 聚光灯下',
    },
    title: '【物种觉醒】万圣节变装玩票，竟觉醒绝世女王魂！',
    body: '万圣节派对上，化妆师闺蜜硬按着你画了个欧美高定全妆、套上黑色亮片鱼尾裙。当你踩着高跟鞋走出化妆间那一秒，全酒吧鸦雀无声——随后爆发出掀翻屋顶的尖叫与掌声！原来你骨子里藏着一位顶级变装天后。',
    choices: [
      {
        label: '拥抱双面美学，正式变异觉醒为【CD】变装女王！',
        sub: '永久变更物种为【CD】｜天菜+12、淋力+16，开启女王结局线',
        tag: '🧬 觉醒 · CD女王',
        resolve() {
          return {
            text: '你爱上了聚光灯下毫无束缚的自己！白天继续体面打拼，夜晚全妆降临艳压众生，你正式觉醒为传奇物种【CD】！',
            delta: { face: 12, diva: 16, clout: 8, san: 10 },
            evolveTo: 'cd',
            vfx: 'evolve',
            stamp: '🧬 觉醒：CD 女王',
            tagsAdd: ['跨物种传奇', '变装女王'],
            setFlags: { evolved_once: true, drag_legend: true },
            highlight: '万圣节一次玩票变装惊艳全场，跨物种觉醒为传奇【CD】',
          };
        },
      },
      {
        label: '拍几张神图留念就好，平时还是回归原物种舒适区',
        sub: '收藏高光瞬间｜稳涨天菜与淋力',
        tag: '限定皮肤',
        resolve() {
          return {
            text: '你把那晚的绝美照片设成了年度置顶回忆，证明自己只是不想卷，真卷起来连女明星都要让路！',
            delta: { face: 6, diva: 8, san: 6 },
            setFlags: { evolved_once: true },
          };
        },
      },
    ],
  },

  {
    id: 'ev_evolve_daddy_upgrade',
    acts: [3],
    weight: 42,
    category: 'evolve',
    condition: (s) => !['daddy', 'cd', 'fem'].includes(s.species) && s.clout >= 68 && !s.flags.evolved_once,
    meta: {
      distance: '岁月加成',
      status: '气场质变',
      profile: '财务自由 · 鬓角微霜',
      badge: '物种飞升',
      location: '陆家嘴高空办公室',
    },
    title: '【物种飞升】名媛力破表！你活成了自己当年的理想爹系',
    body: '三十七岁那年，你站在落地窗前系好真丝领带，看着自己一手打拼出来的资产数字与愈发沉稳迷人的轮廓。手机里二十出头的弟弟们开始尊称你一声“哥”甚至“Daddy”——岁月不仅没打败你，还把你锻造成了食物链顶端的【爹系】！',
    choices: [
      {
        label: '坦然加冕！正式进化为多金成熟【爹系】',
        sub: '永久变更物种为【爹系】｜名媛+14、道心+16',
        tag: '🧬 飞升 · 爹系',
        resolve() {
          return {
            text: '从此再无年龄焦虑，你成了别人仰望的资本与港湾！跨物种飞升【爹系】达成！',
            delta: { clout: 14, san: 16, face: 6 },
            evolveTo: 'daddy',
            vfx: 'evolve',
            stamp: '🧬 飞升：爹系',
            tagsAdd: ['跨物种传奇'],
            setFlags: { evolved_once: true },
            highlight: '三十七岁凭实力完成阶层跨越，跨物种飞升顶级【爹系】',
          };
        },
      },
      {
        label: '保持少年心气，拒绝被称为“爹”',
        sub: '永远年轻｜天菜与道心双涨',
        tag: '拒绝叫爹',
        resolve() {
          return {
            text: '你笑着拉黑了喊你叔叔的小屁孩：“叫哥可以，叫爹加钱！”',
            delta: { face: 8, san: 10 },
            setFlags: { evolved_once: true },
          };
        },
      },
    ],
  },

  // ==================== 4 条多回合连锁短剧情线 ====================
  // --- 线1：直男/已婚秘恋线（Stage 2 & 3，Stage 1 在 ev_landmark_008km） ---
  {
    id: 'ev_chain_boss_2',
    acts: [2],
    weight: 42,
    category: 'chain',
    condition: (s) => s.flags.chain_boss_stage === 1,
    meta: {
      distance: '0.00km',
      status: '直男秘恋 · 第二幕',
      profile: '出差标间 · 深夜敲门',
      badge: '连锁剧情',
      location: '三亚出差 · 酒店阳台',
    },
    title: '【直男秘恋②】三亚出差夜，主管拎着两瓶红酒敲响你房门',
    body: '公司年会出差三亚，晚宴散场后直男主管借着酒劲敲开你的房门。他解开领口两颗扣子，眼神滚烫又克制：“其实我这几年活得像个提线木偶……只有跟你在一起时，我才觉得自己像活着的。”话音未落，他手机屏幕亮了——备注是【老婆】。',
    choices: [
      {
        label: '接过红酒继续这场危险游戏，顺便套牢他的核心项目权！',
        sub: '浪值飙升｜推进至秘恋终局',
        tag: '禁忌加码',
        check: { stat: 'face', dc: 55, talentBonus: ['straight_curse', 'time_lord'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '他按掉电话，彻底沉沦在你的魅力里。出差回来你直接升任部门副总监，但你知道，这场走钢丝的秘密游戏迟早要迎来摊牌时刻。',
              delta: { clout: 16, wild: 16, face: 6, san: -6 },
              vfx: 'crit',
              stamp: '🔥 禁忌升职',
              tagsAdd: ['直男克星'],
              setFlags: { chain_boss_stage: 2 },
            };
          }
          return {
            text: '他接完老婆视频电话后瞬间清醒愧疚，扔下一句“昨晚我喝多了忘了吧”就落荒而逃——经典直男事后圣人模式！',
            delta: { san: -14, diva: 6, wild: 8 },
            vfx: 'disaster',
            stamp: '🤡 圣人模式',
            setFlags: { chain_boss_stage: 2 },
          };
        },
      },
      {
        label: '帮他接通电话前把门拉开：“主管，快回你老婆视频吧，咱俩只谈公事”',
        sub: '及时刹车止损｜保道心清白',
        tag: '清醒抽身',
        resolve() {
          return {
            text: '你亲手掐灭了这段注定狗血的已婚禁忌恋。主管虽然失落，却对你多了几分敬重，你的职场声誉也干干净净。',
            delta: { san: 14, clout: 6, wild: -6 },
            setFlags: { chain_boss_stage: 99 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_chain_boss_3',
    acts: [2, 3],
    weight: 46,
    category: 'chain',
    condition: (s) => s.flags.chain_boss_stage === 2,
    meta: {
      distance: '天台摊牌',
      status: '直男秘恋 · 终章',
      profile: '风暴前夕 · 全员修罗场',
      badge: '剧情终章',
      location: '写字楼天台',
    },
    title: '【直男秘恋③】他老婆查到了账单！天台上的终极摊牌',
    body: '纸终究包不住火！主管老婆拿着一张高奢酒店消费清单杀到了公司楼下，主管慌得像只热锅蚂蚁把你叫到天台：“宝贝，她怀疑我外面有女人！要不我先把你调去分公司避避风头，或者我真跟她摊牌离婚？”',
    choices: [
      {
        label: '微笑掏出早已准备好的大厂跳槽 Offer：“别演了，我早找好下家了”',
        sub: '顶级猎手优雅退场｜检定：淋力',
        tag: '优雅收割',
        check: { stat: 'diva', dc: 56, talentBonus: ['radar', 'straight_curse'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你把项目成果、薪资涨幅全装进了自己口袋，优雅递交辞呈转身跳槽涨薪 50%！留下主管在天台风中凌乱——直男收割机的最高境界，就是万花丛中过、绝不沾因果！',
              delta: { clout: 16, diva: 14, san: 14, wild: 6 },
              vfx: 'crit',
              stamp: '👑 直男收割机',
              tagsAdd: ['直男克星'],
              setFlags: { chain_boss_stage: 3, straight_reaper_win: true },
              highlight: '在直男主管东窗事发前优雅跳槽涨薪 50%，全身而退封神',
            };
          }
          return {
            text: '主管老婆居然顺藤摸瓜冲上天台，一见你是男的瞬间宕机三秒，随后把你们俩一起挂上了公司内网论坛……全城吃瓜吃到撑！',
            delta: { san: -18, diva: 10, wild: 12 },
            vfx: 'disaster',
            stamp: '📢 内网炸锅',
            setFlags: { chain_boss_stage: 3 },
          };
        },
      },
      {
        label: '冷静劝他回家负责，彻底告别已婚直男剧本',
        sub: '回归体面｜道心大回血',
        tag: '悬崖勒马',
        resolve() {
          return {
            text: '你平静地说：“你放不下体面婚姻，我也绝不当地下影子，到此为止吧。”下楼那一刻，风把过去全吹散了。',
            delta: { san: 14, wild: -10 },
            setFlags: { chain_boss_stage: 3 },
          };
        },
      },
    ],
  },

  // --- 线2：开放式关系互卷线（Stage 2 & 3，Stage 1 在 ev_landmark_openrel） ---
  {
    id: 'ev_chain_open_2',
    acts: [2, 3],
    weight: 42,
    category: 'chain',
    condition: (s) => s.flags.chain_open_stage === 1,
    meta: {
      distance: '0.01km',
      status: '开放互卷 · 第二幕',
      profile: '同一个夜店 · 各自带新欢',
      badge: '连锁剧情',
      location: '霓虹酒吧 · 厕所走廊',
    },
    title: '【开放式关系②】酒吧狭路相逢！你们各自牵着新欢撞个正着',
    body: '开放式关系执行到第三个月，最戏剧化的一幕发生了：你在酒吧走廊刚跟一位极品天菜贴耳说笑，转角一抬头——你那位“正牌对象”正揽着一个 19 岁白袜弟弟迎面走来！四双眼睛在霓虹灯下噼里啪啦擦出静电。',
    choices: [
      {
        label: '大方走上去碰杯介绍：“哟，这是我室友！弟弟好好照顾他哦~”',
        sub: '心理战天花板｜检定：淋力',
        tag: '心理碾压',
        check: { stat: 'diva', dc: 55, talentBonus: ['time_lord', 'lin_master'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你松弛得像在主持颁奖礼，反倒把你对象整得当场破防、脸绿得像翡翠！那个 19 岁弟弟也被你的气场帅到，回头偷偷找你要了微信。',
              delta: { diva: 14, face: 8, wild: 12, san: 8 },
              vfx: 'crit',
              stamp: '🔥 降维破防',
              setFlags: { chain_open_stage: 2 },
            };
          }
          return {
            text: '表面笑嘻嘻，转身进厕所直接委屈到猛吸氧，手抖着给闺蜜连发八条 60 秒语音方阵！',
            delta: { san: -14, wild: 8 },
            vfx: 'disaster',
            stamp: '💔 走廊破防',
            setFlags: { chain_open_stage: 2 },
          };
        },
      },
      {
        label: '脑洞大开提议：“既然碰上了，不如拼个大卡座一起喝？”',
        sub: '超级狂野展开｜高浪值豪赌',
        tag: 'R级修罗场',
        check: { stat: 'wild', dc: 45 },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '四个人居然越喝越投机，直接变成了年度最离谱的“四人行哲学研讨夜”，你的圈内传奇度直线飙升！',
              delta: { wild: 18, diva: 10, clout: 6, san: 4 },
              vfx: 'crit',
              stamp: '🥂 四人修罗场',
              setFlags: { chain_open_stage: 2 },
            };
          }
          return {
            text: '拼桌不到十分钟就开始明嘲暗讽，最后直接演变成四个人互泼香槟，被保安集体请出了门！',
            delta: { san: -16, clout: -6, wild: 10 },
            vfx: 'disaster',
            stamp: '🍾 香槟大战',
            setFlags: { chain_open_stage: 2 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_chain_open_3',
    acts: [3],
    weight: 44,
    category: 'chain',
    condition: (s) => s.flags.chain_open_stage === 2,
    meta: {
      distance: '终极谈判',
      status: '开放互卷 · 终章',
      profile: '撕毁协议还是重归于好？',
      badge: '剧情终章',
      location: '阳台深夜烟火',
    },
    title: '【开放式关系③】他红着眼求关闭开放协议：“我受不了别人碰你”',
    body: '互卷大半年后，当初主动提出开放式关系的他，终于在一个下雨天彻底认输。他删掉了所有软件，跪在沙发边红着眼求你：“我错了，开放式关系根本不是自由，是凌迟……我们重新做回彼此唯一的伴侣好不好？”',
    choices: [
      {
        label: '“晚了！老娘已经爱上了自由，但可以留你当一辈子好姐妹”',
        sub: '潇洒单飞｜淋力与道心双巅',
        tag: '独美封神',
        resolve() {
          return {
            text: '你优雅地把合租钥匙交回他手里，搬进了属于自己的江景大平层。这场开放式互卷大赛，最终赢家只有清醒又迷人的你自己！',
            delta: { diva: 12, san: 16, clout: 10 },
            vfx: 'crit',
            stamp: '👑 独美赢家',
            setFlags: { chain_open_stage: 3 },
            highlight: '在开放式关系互卷中大获全胜，潇洒单飞独美封神',
          };
        },
      },
      {
        label: '定下严苛排他条款与小红盾铁律，给他最后一次真心机会',
        sub: '破镜重圆｜冲刺【神仙眷侣】',
        tag: '浪子回头',
        resolve(s) {
          return {
            text: '经此一役，他彻底收了心变成二十四孝模范伴侣，还把工资卡主动上交给你保管。兜兜转转，你们竟真的走到了猫狗双全的安稳岁月。',
            delta: { san: 16, clout: 8, wild: -12 },
            shield: '安全铁律',
            vfx: 'crit',
            stamp: '💞 浪子回头',
            tagsAdd: ['真爱上岸'],
            setFlags: { chain_open_stage: 3, met_soulmate: true, love_points: (s.flags.love_points || 0) + 2 },
            highlight: '经历开放式修罗场洗礼后重修旧好，将伴侣调教成忠犬模范',
          };
        },
      },
    ],
  },

  // --- 线3：形婚史密斯夫妇线（Stage 2 & 3，Stage 1 在 ev_landmark_lavender） ---
  {
    id: 'ev_chain_lavender_2',
    acts: [3],
    weight: 46,
    category: 'chain',
    condition: (s) => s.flags.chain_lavender_stage === 1,
    meta: {
      distance: '0.00km',
      status: '史密斯夫妇 · 第二幕',
      profile: '婆婆岳母联合突击查房',
      badge: '连锁剧情',
      location: '形婚样板房客厅',
    },
    title: '【形婚史密斯夫妇②】警报！双方老妈提着老母鸡突击查房',
    body: '周日清晨八点，门锁突然响起！你妈和“老婆”她妈竟然偷偷结盟，提着两只活老母鸡杀到婚房突击检查！更要命的是：主卧衣柜里挂着你对象昨晚落下的白袜，次卧里还躺着她拉拉伴侣的短发假发与机车头盔！',
    choices: [
      {
        label: '五秒极限清场！你冲去藏白袜，她光速换睡衣扮恩爱小娇妻',
        sub: '奥斯卡级双人配合｜检定：道心 / 影帝加成',
        tag: '影帝救场',
        check: { stat: 'san', dc: 54, talentBonus: ['closet_oscar', 'time_lord'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '开门那一刻，你系着围裙端出煎蛋，她温柔帮你擦嘴角，甚至顺手把机车头盔解释成了“夫妻俩周末骑行爱好”！两位老妈感动得直抹眼泪，当场每人塞了个两万块大红包！',
              delta: { clout: 14, san: 12, diva: 8 },
              vfx: 'crit',
              stamp: '🏆 演技封神',
              setFlags: { chain_lavender_stage: 2 },
              highlight: '面对双方老妈清晨突击查房，五秒清场演活奥斯卡级恩爱戏码',
            };
          }
          return {
            text: '你妈在床头柜翻出了两张不同的男性体检单，场面一度冷到零下十度！你和拉拉盟友强撑着编了半小时“帮健身教练代领”才勉强糊弄过去，险些当场杀青。',
            delta: { san: -14, diva: 6 },
            vfx: 'disaster',
            stamp: '😰 险些穿帮',
            setFlags: { chain_lavender_stage: 2 },
          };
        },
      },
      {
        label: '花钱请两位老妈去五星水疗中心一日游，趁机彻底布置样板房',
        sub: '钞能力调虎离山｜稳妥过关',
        tag: '调虎离山',
        resolve() {
          return {
            text: '两位老妈被高奢 Spa 哄得心花怒放，逢人就夸女婿孝顺体贴。虽然花了点小钱，但换来了整整一年的免检金牌！',
            delta: { clout: -8, san: 12 },
            setFlags: { chain_lavender_stage: 2 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_chain_lavender_3',
    acts: [3],
    weight: 48,
    category: 'chain',
    condition: (s) => s.flags.chain_lavender_stage === 2,
    meta: {
      distance: '终极杀青',
      status: '史密斯夫妇 · 终章',
      profile: '催生大考 & 财产公证',
      badge: '剧情终章',
      location: '公证处 & 年夜饭圆桌',
    },
    title: '【形婚史密斯夫妇③】终极催生大考：奥斯卡双黄蛋收官！',
    body: '形婚第五年，长辈们祭出终极杀招：“怎么还不生孩子？！”你和这位酷飒拉拉盟友坐在咖啡馆里对视一笑：五年并肩作战，你们早已从契约搭档变成了彼此最信任的家人。如今该给这部大片写一个完美结局了。',
    choices: [
      {
        label: '祭出“双丁克医学报告”+ 完善遗产意定监护，彻底拿下奥斯卡终身成就奖！',
        sub: '锁定【奥斯卡形婚影帝】结局｜全维大胜',
        tag: '奥斯卡封帝',
        resolve() {
          return {
            text: '你们联手演绎了一出感人至深的“互相不离不弃丁克深情戏”，彻底断绝了亲戚催生念头。财产明晰、各自有爱人、双方父母还夸你们模范夫妻——史密斯夫妇大获全胜！',
            delta: { clout: 14, san: 16, diva: 10 },
            vfx: 'crit',
            stamp: '🏆 形婚影帝',
            tagsAdd: ['形婚影帝'],
            setFlags: { chain_lavender_stage: 3, lavender_win: true },
            highlight: '与拉拉盟友完美通关催生大考，联手摘得奥斯卡形婚影帝桂冠',
          };
        },
      },
      {
        label: '和平解约、各自带真爱远走高飞：“兄弟，这五年谢了！”',
        sub: '体面杀青｜迈向彻底自由',
        tag: '和平杀青',
        resolve() {
          return {
            text: '你们在民政局门口笑着拍了张杀青合影，像演完一场伟大舞台剧的老搭档，各自奔赴真正属于自己的自由人生。',
            delta: { san: 16, diva: 6 },
            closet: '半出柜',
            setFlags: { chain_lavender_stage: 3 },
          };
        },
      },
    ],
  },

  // --- 线4：小红书擦边网红线（Stage 1, 2, 3） ---
  {
    id: 'ev_chain_xhs_1',
    acts: [1, 2],
    weight: 22,
    category: 'chain',
    condition: (s) => !s.flags.chain_xhs_stage,
    meta: {
      distance: '小红书热推',
      status: '起号黄金期',
      profile: '“浴室水汽 + 锁骨光影”',
      badge: '网红开线',
      location: '出租屋卫生间 · 补光灯前',
    },
    title: '【小红书擦边线①】浴室对镜拍：一觉醒来涨粉两万！',
    body: '你半夜洗完澡随手拍了张若隐若现的浴室湿发对镜照，配文“加班好累，有没有人陪我吃宵夜”，结果一觉醒来小红书炸出了 999+ 红点——两万粉丝涌入，评论区全是“哥哥求联系方式”“姐妹你这套睡衣链接在哪”！',
    choices: [
      {
        label: '趁热打铁！确立“毒舌鉴茶 × 氛围擦边”垂直人设正式起号',
        sub: '开启【小红书擦边网红线】｜检定：淋力 / 流量密码加成',
        tag: '流量起飞',
        check: { stat: 'diva', dc: 48, talentBonus: ['thirst_trap', 'socialite_body'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你把身材擦边和犀利情感嘴替完美结合，第二篇《一眼识别软件已婚直男的五个细节》直接冲上十万赞，第一笔香氛广告费稳稳入账！',
              delta: { clout: 14, diva: 12, face: 6 },
              vfx: 'crit',
              stamp: '📱 爆款起号',
              tagsAdd: ['小红书博主'],
              setFlags: { chain_xhs_stage: 1 },
              highlight: '浴室湿发照意外引爆小红书，正式踏上毒舌擦边博主之路',
            };
          }
          return {
            text: '刚红两天就被键盘侠举报“低俗擦边”限流七天，但你摸透了平台的审核尺度，发誓卷土重来！',
            delta: { diva: 8, clout: 4, san: -4 },
            setFlags: { chain_xhs_stage: 1 },
          };
        },
      },
      {
        label: '立刻设成仅自己可见！“万一被老板和亲戚刷到直接社死”',
        sub: '稳妥保深柜｜道心微涨',
        tag: '深柜保命',
        resolve() {
          return {
            text: '你火速锁了帖子顺便关了通讯录推荐，感叹：流量虽香，但保住饭碗和柜门更要紧。',
            delta: { san: 8 },
            setFlags: { chain_xhs_stage: 99 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_chain_xhs_2',
    acts: [2],
    weight: 42,
    category: 'chain',
    condition: (s) => s.flags.chain_xhs_stage === 1,
    meta: {
      distance: '10W 粉丝节点',
      status: '网红线 · 第二幕',
      profile: '同行眼红挂壁 + 医美天价商单',
      badge: '连锁剧情',
      location: '网红咖啡馆 · 拍摄现场',
    },
    title: '【小红书擦边线②】恰饭被同行眼红挂壁：你竟然是 P 图怪？',
    body: '粉丝破十万、商单接到手软之际，一个嫉妒你的老牌网红放出你在火锅店狼吞虎咽的生图黑照，发长文嘲讽你“全是科技狠活与精装擦边”。评论区瞬间涌入上千黑粉看笑话！',
    choices: [
      {
        label: '直接开素颜直播边嗦粉边反杀：“老娘生图照样吊打你十级美颜！”',
        sub: '硬核反黑吸死忠｜检定：淋力或天菜度',
        tag: '直播反杀',
        check: { stat: 'diva', dc: 54, talentBonus: ['lin_master', 'thirst_trap'] },
        resolve(s, out) {
          if (out === 'success' || out === 'crit') {
            return {
              text: '你坦荡素颜出镜金句频出，把黑粉逗得当场路转粉，一场直播带货狂卖五十万！挂你的同行反而被扒出偷税漏税直接凉透！',
              delta: { clout: 18, diva: 14, san: 10 },
              vfx: 'crit',
              stamp: '🔥 黑红翻盘',
              setFlags: { chain_xhs_stage: 2 },
              highlight: '被同行放生图黑料陷害，靠素颜直播犀利反杀直接带货五十万',
            };
          }
          return {
            text: '直播间美颜突然断线卡顿，你情急之下爆了句粗口又被截成鬼畜视频，粉丝掉了一波但讨论度反而更高了。',
            delta: { san: -12, diva: 8, clout: 4 },
            vfx: 'disaster',
            stamp: '📉 直播翻车',
            setFlags: { chain_xhs_stage: 2 },
          };
        },
      },
      {
        label: '冷处理停更一周，趁机转型高级生活方式博主',
        sub: '体面避锋芒｜保道心',
        tag: '冷处理',
        resolve() {
          return {
            text: '互联网的记忆只有七秒，一周后你发了一组质感爆棚的极简旅行大片，顺利洗白并提高了客单价。',
            delta: { clout: 10, san: 8 },
            setFlags: { chain_xhs_stage: 2 },
          };
        },
      },
    ],
  },

  {
    id: 'ev_chain_xhs_3',
    acts: [3],
    weight: 46,
    category: 'chain',
    condition: (s) => s.flags.chain_xhs_stage === 2,
    meta: {
      distance: '百万大V门槛',
      status: '网红线 · 终章',
      profile: 'MCN 天价签约 vs 独立工作室',
      badge: '剧情终章',
      location: 'MCN 总部会议室',
    },
    title: '【小红书擦边线③】百万粉临门一脚：签卖身契还是自建毒舌帝国？',
    body: '你的账号冲到八十万粉，成为全网最有梗的通讯录毒舌美学大V！头部 MCN 甩出一份百万签约费合同，但要求你按剧本炒作假恋情、继续打低俗擦边球；另一方面，你也可以自建独立工作室，做有底线有腔调的头部毒舌博主。',
    choices: [
      {
        label: '拒绝假剧本！成立独立毒舌美学工作室，靠实力冲破百万粉！',
        sub: '锁定【小红书万粉毒舌博主】顶级结局｜名媛与淋力双爆',
        tag: '封神大V',
        resolve() {
          return {
            text: '你坚持真实犀利的毒舌风格与高级审美，不仅粉丝稳稳破百万、商单排到明年，还出版了畅销散文集《通讯录生存指南》！广告打款比爱情靠谱一万倍！',
            delta: { clout: 20, diva: 16, san: 12 },
            closet: '全网出柜',
            vfx: 'crit',
            stamp: '📱 百万毒舌王',
            tagsAdd: ['小红书博主', '全城嘴替'],
            setFlags: { chain_xhs_stage: 3, xhs_legend: true },
            highlight: '拒绝MCN假剧本自建工作室，晋升百万粉毒舌美学顶流博主',
          };
        },
      },
      {
        label: '签下高价合同迅速套现一波，赚够买房首付直接退网享受生活！',
        sub: '落袋为安｜爆赚名媛力',
        tag: '套现离场',
        resolve() {
          return {
            text: '你配合拍了半年爆款剧本，稳稳把七位数签约费塞进腰包买了全款海景房，在口碑下滑前优雅宣布“退网专注生活”——资本家看了都直呼内行！',
            delta: { clout: 24, san: 6, diva: 4 },
            setFlags: { chain_xhs_stage: 3, xhs_legend: true },
          };
        },
      },
    ],
  },
];
