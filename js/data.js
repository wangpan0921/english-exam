// 2026 新版北京版（2024 教材）六年级上册全册考点题库
// 覆盖 Unit 1 - Unit 8，共 28 课、6 组 Letters and Sounds、6 个 Project

var UNITS = [
  {
    id: 1,
    title: 'A Wonderful Summer Holiday',
    cn: '精彩的暑假',
    lessons: 4,
    theme: '一般过去时 · 假期活动',
    color: '#3B82F6',
    words: [
      ['enjoyed', '享受；喜爱（enjoy 过去式）'], ['summer holiday', '暑假'],
      ['camp', '营地'], ['summer camp', '夏令营'], ['hike', '远足'],
      ['picnic', '野餐'], ['take photos', '拍照'], ['visit', '参观；拜访'],
      ['museum', '博物馆'], ['wonderful', '绝妙的'], ['meaningful', '有意义的'],
      ['volunteer', '志愿者'], ['volunteer work', '志愿工作'],
      ["old people's home", '养老院'], ['read newspapers', '读报纸'],
      ['clean rooms', '打扫房间'], ['grow vegetables', '种菜'], ['learn', '学习'],
      ['travel', '旅行'], ['traveled', '旅行（过去式）'], ['stay', '停留；待'],
      ['stay with', '和……待在一起'], ['farm', '农场'], ['feed chickens', '喂鸡'],
      ['pick fruit', '摘水果'], ['swim', '游泳'], ['exciting', '令人激动的'],
      ['story', '故事'], ['collect', '收集'], ['shell', '贝壳'],
      ['sea', '大海'], ['draw pictures', '画画'], ['practise', '练习'],
      ['skill', '技能'], ['keep a diary', '写日记'], ['went', '去（go 过去式）'],
      ['had', '有；度过（have 过去式）'], ['took', '拿；拍（take 过去式）'],
      ['fed', '喂（feed 过去式）'], ['swam', '游泳（swim 过去式）'],
      ['kept', '保持；写（keep 过去式）'], ['did', '做（do 过去式）']
    ],
    sentences: [
      ['We all enjoyed our summer holiday.', '我们都很享受我们的暑假。'],
      ['Where did you go during the summer holiday?', '暑假期间你去哪里了？'],
      ['I went to a summer camp.', '我去了一个夏令营。'],
      ['What did you do there?', '你在那里做了什么？'],
      ['I hiked and had a picnic.', '我远足、野餐了。'],
      ['All of us had a meaningful summer holiday.', '我们所有人都度过了一个有意义的暑假。'],
      ['I did volunteer work.', '我做了志愿工作。'],
      ['I helped old people read newspapers.', '我帮老人读报纸。'],
      ['I traveled to the countryside.', '我去乡下旅行了。'],
      ['I stayed with my grandparents on their farm.', '我和爷爷奶奶待在他们的农场里。'],
      ['I fed chickens and picked fruit.', '我喂鸡、摘水果。'],
      ['She collected shells at the seaside.', '她在海边捡贝壳。'],
      ['He kept a diary every day.', '他每天写日记。']
    ],
    grammar: [
      {q: 'Where ___ you go during the summer holiday?', o: ['did', 'do', 'are', 'were'], a: 0, e: '一般过去时特殊疑问句用 did，后面动词变回原形 go。', tag: 'did + 动词原形' },
      {q: 'I ___ to a summer camp last week.', o: ['go', 'went', 'goes', 'going'], a: 1, e: 'go 的不规则过去式是 went。', tag: '不规则过去式' },
      {q: 'What ___ you do there?', o: ['did', 'does', 'do', 'was'], a: 0, e: '过去时疑问句助动词用 did。', tag: 'did + 动词原形' },
      {q: 'We all ___ our summer holiday.', o: ['enjoy', 'enjoyed', 'enjoying', 'enjoys'], a: 1, e: 'enjoy 是规则动词，过去式加 -ed。', tag: '规则过去式' },
      {q: 'I ___ chickens and picked fruit on the farm.', o: ['feed', 'fed', 'feeded', 'feeding'], a: 1, e: 'feed 的不规则过去式是 fed。', tag: '不规则过去式' },
      {q: 'I helped old people ___ newspapers.', o: ['read', 'readed', 'reading', 'reads'], a: 0, e: 'help sb. (to) do sth.，动词用原形。', tag: 'help sb. do sth.' },
      {q: 'The summer camp was very ___. I enjoyed every minute.', o: ['excited', 'exciting', 'excite', 'excites'], a: 1, e: 'exciting 形容事物「令人兴奋」，excited 形容人「感到兴奋」。', tag: 'exciting / excited' },
      {q: 'She ___ shells at the seaside.', o: ['collect', 'collected', 'collecting', 'collects'], a: 1, e: '描述过去动作，collect 加 -ed。', tag: '规则过去式' },
      {q: 'He ___ a diary every day during the holiday.', o: ['keep', 'keeps', 'kept', 'keeping'], a: 2, e: 'keep 的不规则过去式是 kept。', tag: '不规则过去式' },
      {q: 'Did you ___ to the museum?', o: ['went', 'go', 'goes', 'going'], a: 1, e: 'Did 开头的疑问句，后面动词必须回原形。', tag: 'did + 动词原形' },
      {q: 'All of us ___ a meaningful summer holiday.', o: ['have', 'had', 'has', 'having'], a: 1, e: 'have 的不规则过去式是 had。', tag: '不规则过去式' },
      {q: 'I ___photos and had a picnic with my friends.', o: ['take', 'taken', 'took', 'taking'], a: 2, e: 'take 的不规则过去式是 took。', tag: '不规则过去式' }
    ],
    phonics: [
      {q: '选出与 are 中划线部分发音相同的单词：care', o: ['chair', 'hear', 'more', 'near'], a: 0, e: 'are / air / ere 常发 /eə/：care, share, chair, air, where。', tag: 'are / air / ere → /eə/', underline: ['are', 'care'] },
      {q: '哪个单词含有 /eə/ 音？', o: ['where', 'here', 'dear', 'beer'], a: 0, e: 'where 中 ere 发 /eə/；here / dear / beer 发 /ɪə/。', tag: 'are / air / ere → /eə/' },
      {q: 'share 与下列哪个词划线部分发音相同？', o: ['air', 'ear', 'oor', 'hear'], a: 0, e: 'share 中 are 与 air 都发 /eə/。', tag: 'are / air / ere → /eə/', underline: ['are', 'air'] }
    ],
    reading: {
      title: "Lily's Summer Camp",
      text: 'Last summer, Lily went to a summer camp in the mountains. She hiked with her friends and had a picnic near a river. She took many photos. On the last day, she collected some beautiful leaves and kept a diary. "It was a wonderful holiday," she said.',
      qs: [
        {q: 'Where did Lily go last summer?', o: ['To the seaside', 'To a summer camp', 'To a museum', 'To a farm'], a: 1},
        {q: 'What did Lily do on the last day?', o: ['She swam', 'She had a picnic', 'She collected leaves and kept a diary', 'She visited grandparents'], a: 2}
      ]
    },
    writing: {
      title: '我的暑假（一般过去时）',
      cn: '用 4–5 句话介绍暑假去了哪里、做了什么、感受如何',
      frames: [
        ['I went to ___ during the summer holiday.', '暑假期间我去了……', ['I went to a summer camp.', '我去了一个夏令营。']],
        ['I ___ there.', '我在那里……', ['I had a picnic there.', '我在那里野餐了。']],
        ['I also ___ with my ___.', '我还和……一起……', ['I also went hiking with my friends.', '我还和朋友一起远足了。']],
        ['I had a ___ summer holiday!', '我度过了……的暑假！', ['I had a wonderful summer holiday!', '我度过了一个精彩的暑假！']]
      ]
    }
  },
  {
    id: 2,
    title: 'Stay Safe and Healthy',
    cn: '安全与健康',
    lessons: 4,
    theme: 'should / must / 祈使句',
    color: '#10B981',
    words: [
      ['safe', '安全的'], ['safely', '安全地'], ['ride bikes', '骑自行车'],
      ['helmet', '头盔'], ['traffic rules', '交通规则'], ['traffic light', '交通信号灯'],
      ['cross', '穿过'], ['careful', '小心的'], ['healthy', '健康的'],
      ['fruit', '水果'], ['vegetable', '蔬菜'], ['junk food', '垃圾食品'],
      ['enough', '充足的'], ['sleep', '睡眠'], ['exercise', '锻炼'],
      ['stay healthy', '保持健康'], ['fire', '火'], ['fire safety', '消防安全'],
      ['match', '火柴'], ['candle', '蜡烛'], ['burn', '燃烧'], ['hurt', '受伤'],
      ['call 119', '拨打 119'], ['exit', '出口'], ['smoke', '烟'],
      ['rule', '规则'], ['dangerous', '危险的'], ['river', '小河'],
      ['climb', '攀爬'], ['fall', '摔倒'], ['ill', '生病的'], ['wash hands', '洗手'],
      ['follow', '遵守'], ['wear', '戴；穿'], ['put out', '扑灭']
    ],
    sentences: [
      ['We should ride bikes safely.', '我们应该安全骑行。'],
      ['You should wear a helmet.', '你应该戴好头盔。'],
      ['We must follow traffic rules.', '我们必须遵守交通规则。'],
      ["Don't ride too fast.", '不要骑太快。'],
      ["It's better to eat right and play smart.", '合理饮食、适度玩乐会更好。'],
      ['We should eat more fruit and vegetables.', '我们应该多吃蔬菜水果。'],
      ["We shouldn't eat too much junk food.", '我们不应该吃太多垃圾食品。'],
      ['We need enough sleep and exercise.', '我们需要充足睡眠和锻炼。'],
      ["Don't play with fire or matches.", '不要玩火和火柴。'],
      ['If there is a fire, call 119 quickly.', '如果着火了，迅速拨打 119。'],
      ['Cover your mouth and nose.', '捂住口鼻。'],
      ["It's dangerous to swim in the river.", '在河里游泳很危险。'],
      ['We should learn more to stay safe and healthy.', '我们要多学习，保证安全健康。']
    ],
    grammar: [
      {q: 'You ___ wear a helmet when you ride a bike.', o: ['should', 'should to', 'are', 'must to'], a: 0, e: 'should + 动词原形，不加 to。', tag: 'should + 原形' },
      {q: 'We ___ follow traffic rules. It is a rule.', o: ['must', 'must to', 'musts', 'are must'], a: 0, e: 'must 表示「必须」，后接动词原形。', tag: 'must + 原形' },
      {q: '___ ride too fast on the road!', o: ['Not', "Don't", "Doesn't", 'No'], a: 1, e: '否定祈使句用 Don\'t + 动词原形。', tag: '否定祈使句' },
      {q: 'It is better ___ more fruit and vegetables.', o: ['eat', 'to eat', 'eating', 'eats'], a: 1, e: "It's better to do sth. 做某事更好。", tag: "It's better to do" },
      {q: 'We ___ eat too much junk food.', o: ['should', 'shouldn’t', 'must', 'need'], a: 1, e: 'shouldn\'t = should not，表示「不应该」。', tag: 'shouldn’t' },
      {q: 'You should ride a bike ___.', o: ['safe', 'safely', 'safety', 'safer'], a: 1, e: '修饰动词 ride 用副词 safely；safe 是形容词。', tag: 'safe / safely' },
      {q: 'It is ___ to swim in the river alone.', o: ['danger', 'dangerous', 'dangers', 'dangerously'], a: 1, e: "It's + 形容词 + to do sth.，用形容词 dangerous。", tag: "It's + adj. + to do" },
      {q: '___ there is a fire, call 119 quickly.', o: ['If', 'Because', 'But', 'And'], a: 0, e: 'if 引导条件句「如果……」。', tag: 'if 条件句' },
      {q: 'We need ___ sleep and exercise.', o: ['enough', 'many', 'a few', 'few'], a: 0, e: 'enough 修饰不可数名词 sleep。', tag: 'enough' },
      {q: '___ play with matches or candles!', o: ['Don’t', 'Not', 'No', 'Doesn’t'], a: 0, e: '警示禁止行为用 Don\'t + 动词原形。', tag: '否定祈使句' },
      {q: 'We should wash our hands ___ we eat.', o: ['before', 'after', 'because', 'if'], a: 0, e: '饭前洗手，用 before。', tag: '安全常识' },
      {q: 'We must ___ the traffic rules.', o: ['follow', 'follows', 'following', 'followed'], a: 0, e: 'must 后接动词原形 follow。', tag: 'must + 原形' }
    ],
    phonics: [
      {q: 'near 中 ear 的发音是？', o: ['/ɪə/', '/eə/', '/ɔː/', '/eɪ/'], a: 0, e: 'ear 常见两读：near, hear 读 /ɪə/；bear, wear 读 /eə/。', tag: 'ear 两读', underline: ['ear'] },
      {q: '选出与 bear 中 ear 发音相同的词：', o: ['wear', 'hear', 'near', 'dear'], a: 0, e: 'bear / wear 中 ear 发 /eə/。', tag: 'ear 两读', underline: ['ear'] },
      {q: 'hear 与下列哪个词发音同类？', o: ['near', 'bear', 'pear', 'wear'], a: 0, e: 'hear 与 near 同属 /ɪə/。', tag: 'ear 两读', underline: ['ear'] }
    ],
    reading: {
      title: 'Fire Safety at Home',
      text: 'Fire can be very dangerous. We must not play with matches or candles. If there is a fire, we should call 119 quickly. Do not use the lift. Cover your mouth and nose with a wet cloth and go out through the exit. Remember: stay low and stay calm.',
      qs: [
        {q: 'What should we do first if there is a fire?', o: ['Play with matches', 'Call 119 quickly', 'Use the lift', 'Hide under the bed'], a: 1},
        {q: 'How should we go out of the house?', o: ['Through the exit', 'Through the lift', 'Through the window only', 'Stay in the room'], a: 0}
      ]
    },
    writing: {
      title: '安全小贴士（should / must / Don’t）',
      cn: '用 4 句话写出 2 条安全建议和 2 条禁止行为',
      frames: [
        ['We should ___.', '我们应该……', ['We should ride bikes safely.', '我们应该安全骑行。']],
        ['We must ___.', '我们必须……', ['We must follow traffic rules.', '我们必须遵守交通规则。']],
        ["Don't ___.", '不要……', ["Don't play with fire or matches.", '不要玩火和火柴。']],
        ["It's dangerous to ___.", '……是危险的。', ["It's dangerous to swim in the river.", '在河里游泳很危险。']]
      ]
    }
  },
  {
    id: 3,
    title: 'Technology and Our Lives',
    cn: '科技与生活',
    lessons: 4,
    theme: '现在进行时 · 一般现在时三单',
    color: '#8B5CF6',
    words: [
      ['technology', '科技'], ['change', '改变'], ['communication', '交流'],
      ['mobile phone', '手机'], ['message', '信息'], ['video call', '视频通话'],
      ['email', '电子邮件'], ['send', '发送'], ['online', '线上的'],
      ['online class', '网课'], ['search', '搜索'], ['information', '信息'],
      ['e-book', '电子书'], ['learn online', '线上学习'], ['useful', '有用的'],
      ['railway', '铁路'], ['connect', '连接'], ['connect … to …', '把……和……相连'],
      ['traveler', '游客'], ['fast', '快的'], ['special', '特别的'],
      ['BDS', '北斗卫星导航系统'], ['satellite', '卫星'], ['navigate', '导航'],
      ['find the way', '认路'], ['driver', '司机'], ['farmer', '农民'],
      ['helpful', '有帮助的'], ['easily', '轻松地'], ['anytime', '随时']
    ],
    sentences: [
      ['Technology is changing our communication.', '科技正在改变我们的交流方式。'],
      ['We can make video calls with mobile phones.', '我们可以用手机打视频电话。'],
      ['People send messages and emails easily.', '人们轻松发送信息和邮件。'],
      ['We can search for information online.', '我们可以上网查找信息。'],
      ['E-books help us learn anytime.', '电子书帮助我们随时学习。'],
      ['Technology makes learning easy.', '科技让学习变得简单。'],
      ['The Qinghai-Xizang Railway connects Xizang to the world.', '青藏铁路把西藏和世界相连。'],
      ['It brings more travelers there.', '它带来更多游客。'],
      ["China's BDS makes people's lives better.", '中国北斗让人们的生活更美好。'],
      ['It helps drivers and farmers a lot.', '它给司机和农民很大帮助。']
    ],
    grammar: [
      {q: 'Technology ___ our communication now.', o: ['is changing', 'changing', 'changes', 'change'], a: 0, e: '现在进行时 be + doing 表示「正在发生变化」。', tag: '现在进行时' },
      {q: 'We can ___ video calls with mobile phones.', o: ['make', 'makes', 'making', 'made'], a: 0, e: 'can + 动词原形。', tag: 'can + 原形' },
      {q: 'The railway ___ Xizang to the world.', o: ['connect', 'connects', 'connecting', 'connected'], a: 1, e: '主语单数，一般现在时动词加 -s。', tag: '一般现在时三单' },
      {q: 'It ___ more travelers there.', o: ['bring', 'brings', 'bringing', 'brought'], a: 1, e: '主语 It 是第三人称单数，bring → brings。', tag: '一般现在时三单' },
      {q: 'Technology makes learning ___.', o: ['easy', 'easily', 'easier', 'ease'], a: 0, e: 'make + 名词 + 形容词，用形容词 easy 作宾补。', tag: 'make + O + adj.' },
      {q: 'We can search ___ information online.', o: ['for', 'at', 'to', 'with'], a: 0, e: 'search for 搜寻，固定搭配。', tag: 'search for' },
      {q: "China's BDS ___ people's lives better.", o: ['make', 'makes', 'making', 'made'], a: 1, e: '主语单数，一般现在时用 makes。', tag: '一般现在时三单' },
      {q: 'It helps drivers and farmers ___.', o: ['a lot', 'a lot of', 'lots of', 'many'], a: 0, e: 'help sb. a lot 帮某人很多，a lot 作副词短语。', tag: 'help sb. a lot' },
      {q: 'People send messages and emails ___.', o: ['easy', 'easily', 'easier', 'ease'], a: 1, e: '修饰动词 send 用副词 easily。', tag: '副词' },
      {q: 'The BDS helps us ___ the way.', o: ['find', 'finds', 'finding', 'found'], a: 0, e: 'help sb. (to) do sth. 用原形 find。', tag: 'help sb. do' }
    ],
    phonics: [
      {q: 'more 中 ore 的发音是？', o: ['/ɔː/', '/əʊ/', '/ɒ/', '/eə/'], a: 0, e: 'ore / oor 常发 /ɔː/：more, store, door, floor。', tag: 'ore / oor → /ɔː/', underline: ['ore'] },
      {q: '选出与 door 中 oor 发音相同的词：', o: ['floor', 'near', 'bear', 'hear'], a: 0, e: 'door / floor 中 oor 都发 /ɔː/。', tag: 'ore / oor → /ɔː/', underline: ['oor'] },
      {q: 'store 与哪个词划线部分发音相同？', o: ['more', 'care', 'wear', 'here'], a: 0, e: 'store / more 中 ore 发 /ɔː/。', tag: 'ore / oor → /ɔː/', underline: ['ore'] }
    ],
    reading: {
      title: 'BDS Helps People',
      text: "China's BDS is a satellite system. It helps people find the way. Drivers use it to navigate in cities. Farmers use it to work on their fields. With BDS, people's lives become safer and easier. Technology really makes our life better.",
      qs: [
        {q: 'What is BDS?', o: ['A mobile phone', 'A satellite system', 'A railway', 'An e-book'], a: 1},
        {q: 'Who uses BDS in the text?', o: ['Drivers and farmers', 'Only students', 'Only travelers', 'Firefighters'], a: 0}
      ]
    },
    writing: {
      title: '改变生活的一项科技',
      cn: '用 4 句话介绍一项科技及其作用（用 can / makes …）',
      frames: [
        ['___ is changing our ___.', '……正在改变我们的……', ['Technology is changing our communication.', '科技正在改变我们的交流方式。']],
        ['We can ___ with it.', '我们可以用它……', ['We can search for information with it.', '我们可以用它查找信息。']],
        ['It makes our life ___.', '它让我们的生活……', ['It makes our life easy and convenient.', '它让我们的生活轻松又便捷。']],
        ['It helps ___ a lot.', '它给……很大帮助。', ['It helps drivers and farmers a lot.', '它给司机和农民很大帮助。']]
      ]
    }
  },
  {
    id: 4,
    title: 'Revision I',
    cn: '复习一 · 期中整合',
    lessons: 2,
    theme: 'U1–U3 综合：三大时态辨析',
    color: '#F59E0B',
    words: [
      ['holiday', '假期'], ['vacation', '假期'], ['volunteer', '志愿者'],
      ['helmet', '头盔'], ['junk food', '垃圾食品'], ['exit', '出口'],
      ['railway', '铁路'], ['satellite', '卫星'], ['message', '信息'],
      ['communication', '交流'], ['meaningful', '有意义的'], ['dangerous', '危险的'],
      ['useful', '有用的'], ['traveler', '游客'], ['careful', '小心的']
    ],
    sentences: [
      ['Where did you go during the summer holiday?', '暑假期间你去哪里了？'],
      ['We should ride bikes safely.', '我们应该安全骑行。'],
      ['Technology is changing our communication.', '科技正在改变我们的交流方式。'],
      ['We can search for information online.', '我们可以上网查找信息。'],
      ["It's dangerous to swim in the river.", '在河里游泳很危险。'],
      ['The Qinghai-Xizang Railway connects Xizang to the world.', '青藏铁路把西藏和世界相连。']
    ],
    grammar: [
      {q: '— What ___ you do last Sunday? — I ___ a picnic.', o: ['did / had', 'do / have', 'did / have', 'are / having'], a: 0, e: 'last Sunday 表过去，问句用 did，答句用 had。', tag: '一般过去时' },
      {q: 'Look! Technology ___ our lives.', o: ['changes', 'is changing', 'changed', 'change'], a: 1, e: 'Look! 提示正在进行，用现在进行时。', tag: '现在进行时' },
      {q: 'The BDS ___ drivers find the way.', o: ['help', 'helps', 'helping', 'helped'], a: 1, e: '主语单数、常态事实，用三单 helps。', tag: '一般现在时三单' },
      {q: 'You ___ wear a helmet. It is a rule.', o: ['should', 'shouldn’t', 'don’t', 'not'], a: 0, e: '提安全建议用 should + 原形。', tag: 'should' },
      {q: '___ play with matches!', o: ["Don't", 'Not', 'No', "Doesn't"], a: 0, e: '否定祈使句 Don\'t + 原形。', tag: '祈使句' },
      {q: 'I ___ to a summer camp and ___ many photos.', o: ['go / take', 'went / took', 'went / take', 'go / took'], a: 1, e: '两处都是过去动作：went / took。', tag: '不规则过去式' },
      {q: "It's better ___ enough sleep every day.", o: ['get', 'to get', 'getting', 'gets'], a: 1, e: "It's better to do sth.", tag: "It's better to do" },
      {q: 'E-books make learning ___.', o: ['easy', 'easily', 'ease', 'easier'], a: 0, e: 'make + O + 形容词。', tag: 'make + O + adj.' }
    ],
    phonics: [
      {q: '选出发 /eə/ 的一组：', o: ['care / chair / where', 'near / hear / dear', 'more / door / floor', 'bear / near / here'], a: 0, e: 'are / air / ere → /eə/；ear 两读需注意。', tag: '/eə/ 汇总' },
      {q: '选出发 /ɔː/ 的一组：', o: ['more / store / door / floor', 'care / share / air', 'near / hear / bear', 'sit / down / goodbye'], a: 0, e: 'ore / oor → /ɔː/。', tag: '/ɔː/ 汇总' }
    ],
    reading: {
      title: 'A Safe and Smart Holiday',
      text: 'Last summer, Tom went to a science museum with his father. They took the subway there. Tom saw many smart machines. His father said, "We should follow the rules and stay safe." On the way home, Tom searched for more information about the machines online.',
      qs: [
        {q: 'How did Tom go to the museum?', o: ['By bike', 'By subway', 'By train', 'On foot'], a: 1},
        {q: 'What did Tom do on the way home?', o: ['He played with fire', 'He kept a diary', 'He searched for information online', 'He fed chickens'], a: 2}
      ]
    },
    writing: {
      title: '三时态小挑战',
      cn: '分别用过去时、现在进行时、一般现在时各写 1 句',
      frames: [
        ['Last summer, I ___.', '去年夏天我……（过去时）', ['Last summer, I went to a summer camp.', '去年夏天我去了夏令营。']],
        ['Look! ___ is ___ now.', '看！……正在……（现在进行时）', ['Look! The boy is reading now.', '看！那个男孩现在正在读书。']],
        ['Technology ___ our life ___.', '科技让生活……（一般现在时）', ['Technology is changing our life greatly.', '科技正在极大地改变我们的生活。']]
      ]
    }
  },
  {
    id: 5,
    title: 'Famous People',
    cn: '名人与榜样',
    lessons: 4,
    theme: 'was / were · 人物介绍',
    color: '#EC4899',
    words: [
      ['famous', '著名的'], ['role model', '榜样'], ['brave', '勇敢的'],
      ['hard-working', '勤奋的'], ['great', '伟大的'], ['helpful', '乐于助人的'],
      ['write', '写'], ['wrote', '写（过去式）'], ['book', '书籍'],
      ['children', '孩子们'], ['storybook', '故事书'], ['writer', '作家'],
      ['both', '两者都'], ['sugar pill', '糖丸'], ['scientist', '科学家'],
      ['invent', '发明'], ['inventor', '发明家'], ['save', '拯救'],
      ['study', '研究'], ['history', '历史'], ['ancient', '古代的'],
      ['thinker', '思想家'], ['artist', '艺术家'], ['wise', '睿智的'],
      ['was', 'am/is 过去式'], ['were', 'are 过去式'], ['kind', '善良的']
    ],
    sentences: [
      ['They are all our role models.', '他们都是我们的榜样。'],
      ['Why is he your role model?', '为什么他是你的榜样？'],
      ['He is brave and hard-working.', '他勇敢又勤奋。'],
      ['They both wrote good books for children.', '他们俩都为孩子们写好书。'],
      ['She wrote many interesting storybooks.', '她写了很多有趣的故事书。'],
      ['He was a great scientist.', '他是一名伟大的科学家。'],
      ['He invented sugar pills to save many children.', '他发明糖丸拯救了很多孩子。'],
      ['There are many famous people in history.', '历史上有很多名人。'],
      ['He was a wise thinker.', '他是一位睿智的思想家。']
    ],
    grammar: [
      {q: 'He ___ a great scientist.', o: ['is', 'was', 'were', 'be'], a: 1, e: '介绍已故或过去的人物用 was（am/is 的过去式）。', tag: 'was / were' },
      {q: 'They ___ wise thinkers in history.', o: ['was', 'were', 'is', 'are'], a: 1, e: '主语 They 复数，过去式用 were。', tag: 'was / were' },
      {q: 'He invented sugar pills ___ save many children.', o: ['to', 'for', 'of', 'at'], a: 0, e: 'to do 不定式表目的「为了……」。', tag: 'to do 表目的' },
      {q: 'They ___ wrote good books for children.', o: ['all', 'both', 'each', 'every'], a: 1, e: 'both 指「两者都」，all 指「三者及以上都」。', tag: 'both / all' },
      {q: 'She ___ many interesting storybooks.', o: ['write', 'writes', 'wrote', 'writing'], a: 2, e: 'write 的不规则过去式是 wrote。', tag: '不规则过去式' },
      {q: 'Why ___ he your role model?', o: ['is', 'was', 'does', 'did'], a: 0, e: '介绍现在心中的榜样用 is。', tag: '主系表问答' },
      {q: 'He is ___ and hard-working.', o: ['brave', 'bravely', 'bravery', 'braver'], a: 0, e: '并列形容词描述品质，用形容词 brave。', tag: '形容词并列' },
      {q: 'He was a wise ___ who wrote about great ideas.', o: ['thinker', 'think', 'thinking', 'thinks'], a: 0, e: '职业名词：writer 作家、scientist 科学家、thinker 思想家、artist 艺术家。', tag: '职业名词' }
    ],
    phonics: [
      {q: 'pick up 连读时，前一个词的尾音与后一个词的首音如何衔接？', o: ['辅音 + 元音自然连读', '两个元音分开读', '全部失去爆破', '只重读第二个词'], a: 0, e: '连读 Sound-linking：前词尾辅音 + 后词首元音自然连读，如 pick up, look at。', tag: '连读', underline: ['pick up'] },
      {q: '下列哪组最适合连读？', o: ['look at', 'big box', 'good morning', 'sit still'], a: 0, e: 'look /k/ + at /æ/ 是「辅音+元音」，自然连读。', tag: '连读' }
    ],
    reading: {
      title: 'The Father of Sugar Pills',
      text: 'Gu Fangzhou was a great Chinese scientist. He studied hard to help children. In the 1960s, he and his team invented sugar pills. The small sweet pills saved many children from a serious illness. He is a true role model for all of us.',
      qs: [
        {q: 'What did Gu Fangzhou invent?', o: ['E-books', 'Sugar pills', 'Railways', 'Helmets'], a: 1},
        {q: 'Why is he a role model?', o: ['He was rich', 'He loved sports', 'He saved many children', 'He wrote storybooks'], a: 2}
      ]
    },
    writing: {
      title: '介绍一位榜样名人',
      cn: '用 4–5 句话写清身份、品质、事迹与感受',
      frames: [
        ['___ is my role model.', '……是我的榜样。', ['Gu Fangzhou is my role model.', '顾方舟是我的榜样。']],
        ['He / She was a ___.', '他/她是一位……', ['He was a great scientist.', '他是一位伟大的科学家。']],
        ['He / She was ___ and ___.', '他/她……又……', ['He was brave and hard-working.', '他勇敢又勤奋。']],
        ['He / She ___ to ___.', '他/她……来……', ['He wanted to help more children.', '他想帮助更多孩子。']],
        ['I want to learn from him / her.', '我想向他/她学习。', ['I want to learn from him.', '我想向他学习。']]
      ]
    }
  },
  {
    id: 6,
    title: 'Our Clothes',
    cn: '我们的服装',
    lessons: 4,
    theme: 'wear / put on · make A from B · keep + adj.',
    color: '#06B6D4',
    words: [
      ['dress', '穿衣；连衣裙'], ['nicely', '得体地'], ['speech', '演讲'],
      ['English speech', '英语演讲'], ['shirt', '衬衫'], ['blouse', '女式衬衫'],
      ['trousers', '裤子'], ['skirt', '短裙'], ['suit', '套装'], ['tidy', '整洁的'],
      ['old clothes', '旧衣服'], ['reuse', '再利用'], ['recycle', '回收'],
      ['give … a new life', '赋予……新生'], ['bag', '包'], ['cloth', '布料'],
      ['make', '制作'], ['smart clothes', '智能服装'], ['amazing', '神奇的'],
      ['change', '变化'], ['cool', '凉爽的'], ['warm', '温暖的'],
      ['special', '特殊的'], ['technology', '科技'], ['special clothing', '特殊服装'],
      ['protective', '防护的'], ['firefighter', '消防员'], ['doctor', '医生'],
      ['uniform', '制服'], ['protect', '保护'], ['jeans', '牛仔裤']
    ],
    sentences: [
      ['We should dress nicely for the English speech.', '我们参加英语演讲应该穿着得体。'],
      ['You can wear a white shirt and black trousers.', '你可以穿白衬衫和黑裤子。'],
      ['We can give old clothes a new life.', '我们可以让旧衣物重获新生。'],
      ['We can make bags from old jeans.', '我们可以用旧牛仔裤做包包。'],
      ['These are amazing smart clothes.', '这些是神奇的智能服装。'],
      ['They can keep us cool or warm.', '它们可以让我们保持凉爽或者温暖。'],
      ['Special clothing keeps people safe and healthy.', '特殊服装保护人们安全健康。'],
      ['Firefighters wear protective clothes.', '消防员穿着防护服。']
    ],
    grammar: [
      {q: 'You can ___ a white shirt for the speech.', o: ['wear', 'put on', 'wears', 'wearing'], a: 0, e: 'wear 表示「穿着」的状态；put on 强调「穿上」的动作。此处指穿着状态。', tag: 'wear / put on' },
      {q: '___ your coat! It is cold outside.', o: ['Wear', 'Put on', 'Dress', 'Wearing'], a: 1, e: '强调「穿上」这个动作，用 Put on。', tag: 'wear / put on' },
      {q: 'We can make bags ___ old jeans.', o: ['from', 'of', 'in', 'with'], a: 0, e: 'make A from B 用 B 制作 A（原料经过加工）。', tag: 'make A from B' },
      {q: 'These smart clothes can keep us ___.', o: ['cool', 'coolly', 'cooling', 'cooled'], a: 0, e: 'keep sb. + 形容词，使某人保持某种状态。', tag: 'keep sb. + adj.' },
      {q: 'Special clothing ___ people safe and healthy.', o: ['keep', 'keeps', 'keeping', 'kept'], a: 1, e: '主语 clothing 不可数、视作单数，一般现在时用 keeps。', tag: '一般现在时三单' },
      {q: 'We should dress ___ for the English speech.', o: ['nice', 'nicely', 'tidy', 'good'], a: 1, e: '修饰动词 dress 用副词 nicely。', tag: '副词' },
      {q: 'We can ___ old clothes a new life.', o: ['give', 'gives', 'gave', 'giving'], a: 0, e: 'can + 动词原形；give … a new life 赋予……新生。', tag: 'can + 原形' },
      {q: 'Firefighters wear ___ clothes to keep safe.', o: ['protective', 'protect', 'protection', 'protects'], a: 0, e: '修饰名词 clothes 用形容词 protective。', tag: '形容词修饰名词' }
    ],
    phonics: [
      {q: 'goodbye 中 /d/ 在 /b/ 前的发音特点是？', o: ['只做口型不爆破', '完全读出爆破音', '变成 /t/', '直接省略整个单词'], a: 0, e: '失去爆破：/p,b,t,d,k,g/ 在辅音前只做口型不爆破，如 goodbye, sit down。', tag: '失去爆破', underline: ['goodbye'] },
      {q: '下列哪组体现了失去爆破？', o: ['sit down', 'look at', 'pick up', 'far away'], a: 0, e: 'sit /t/ + down /d/，/t/ 在辅音前失去爆破。', tag: '失去爆破' }
    ],
    reading: {
      title: 'Clothes That Help',
      text: 'Different jobs need different clothes. Firefighters wear protective clothes to keep safe from fire. Doctors wear clean uniforms at work. Today, scientists also make smart clothes. Some can keep us cool in summer and warm in winter. Old clothes can become new bags, too!',
      qs: [
        {q: 'Why do firefighters wear protective clothes?', o: ['To look cool', 'To keep safe from fire', 'To keep warm', 'To win a race'], a: 1},
        {q: 'What can we do with old clothes?', o: ['Make new bags', 'Throw them away', 'Eat them', 'Use them as phones'], a: 0}
      ]
    },
    writing: {
      title: '介绍一件特别的衣服',
      cn: '用 4 句话写名称、功能、适用场合与环保/科技亮点',
      frames: [
        ['This is a special ___.', '这是一件特别的……', ['This is a special smart coat.', '这是一件特别的智能外套。']],
        ['You can wear it ___.', '你可以在……穿它。', ['You can wear it in winter.', '你可以在冬天穿它。']],
        ['It can keep us ___.', '它能让我们保持……', ['It can keep us cool or warm.', '它能让我们保持凉爽或温暖。']],
        ['We can make it from ___.', '我们可以用……制作它。', ['We can make it from old jeans.', '我们可以用旧牛仔裤制作它。']]
      ]
    }
  },
  {
    id: 7,
    title: 'The Chinese Zodiac',
    cn: '中国十二生肖',
    lessons: 4,
    theme: '生肖文化 · 一般过去时叙事',
    color: '#F97316',
    words: [
      ['zodiac', '生肖'], ['Chinese zodiac', '中国生肖'], ['zodiac year', '本命年'],
      ['animal', '动物'], ['rat', '鼠'], ['ox', '牛'], ['tiger', '虎'],
      ['rabbit', '兔'], ['dragon', '龙'], ['snake', '蛇'], ['horse', '马'],
      ['sheep', '羊'], ['monkey', '猴'], ['rooster', '鸡'], ['dog', '狗'],
      ['pig', '猪'], ['fan', '爱好者'], ['a big fan of', '……的狂热爱好者'],
      ['cycle', '循环'], ['twelve', '十二'], ['every', '每一个'],
      ['stamp', '邮票'], ['zodiac stamp', '生肖邮票'], ['collect stamps', '集邮'],
      ['colourful', '色彩丰富的'], ['story', '故事'], ['race', '比赛'],
      ['run', '跑'], ['win', '赢'], ['won', '赢（过去式）'], ['order', '顺序'],
      ['arrive', '到达']
    ],
    sentences: [
      ['This year is my zodiac year.', '今年是我的本命年。'],
      ['What’s your zodiac animal?', '你的生肖是什么？'],
      ['My zodiac animal is the tiger.', '我属虎。'],
      ["I'm a big fan of the Chinese zodiac.", '我非常喜欢中国生肖。'],
      ['The zodiac cycle is 12 years.', '生肖一轮是 12 年。'],
      ['I collect Chinese zodiac stamps.', '我收集生肖邮票。'],
      ['They are colourful and beautiful.', '它们色彩艳丽，很漂亮。'],
      ['This is a story of Chinese zodiac animals.', '这是一个生肖动物的故事。'],
      ['The rat won the race.', '老鼠赢得了比赛。']
    ],
    grammar: [
      {q: '— What’s your zodiac animal? — ___ the rabbit.', o: ["It's", 'Its', 'They’re', 'I’m'], a: 0, e: "It's = It is，主系表回答生肖。", tag: '主系表问答' },
      {q: 'The zodiac cycle ___ 12 years.', o: ['is', 'are', 'was', 'were'], a: 0, e: '主语单数、客观事实，用 is。', tag: '主系表' },
      {q: "I'm a big fan ___ the Chinese zodiac.", o: ['of', 'in', 'at', 'for'], a: 0, e: 'a fan of … ……的爱好者。', tag: 'a fan of' },
      {q: 'The rat ___ the race.', o: ['win', 'wins', 'won', 'winning'], a: 2, e: 'win 的不规则过去式是 won，讲述传说故事用过去时。', tag: 'win → won' },
      {q: 'I ___ Chinese zodiac stamps.', o: ['collect', 'collects', 'collected', 'collecting'], a: 0, e: '一般现在时表达能力与爱好，主语 I 用原形。', tag: '一般现在时' },
      {q: 'The stamps are ___ and beautiful.', o: ['colour', 'colourful', 'colours', 'colourfully'], a: 1, e: '并列形容词修饰邮票，用 colourful。', tag: '形容词并列' },
      {q: 'The Chinese Zodiac 首字母为什么要大写？', o: ['因为是专有名词', '因为是动词', '因为是复数', '因为是数字'], a: 0, e: 'the Chinese Zodiac 是专有名词，实词首字母大写。', tag: '专有名词' },
      {q: 'How many animals are there in the Chinese zodiac?', o: ['Ten', 'Eleven', 'Twelve', 'Thirteen'], a: 2, e: '十二生肖共 12 种动物，cycle 为 12 年。', tag: '文化常识' }
    ],
    phonics: [
      {q: '多音节单词 wonderful 的单词重音主要落在？', o: ['第一个音节', '最后一个音节', '每个音节都重读', '没有重音'], a: 0, e: '英语多音节词有重读音节，wonderful 重音在首音节。', tag: '单词重音', underline: ['wonderful'] },
      {q: '句子 I LIKE apples 中通常重读的是？', o: ['实词 like / apples', '虚词 I', '所有词 equally', '只重读最后一个字母'], a: 0, e: '句子重音：名词、动词、形容词等实词重读，代词等虚词弱读。', tag: '句子重音', underline: ['LIKE', 'apples'] }
    ],
    reading: {
      title: 'Why Is the Rat First?',
      text: 'Long ago, the animals had a race to decide the order of the Chinese zodiac. The rat was small, but it was very clever. It asked the ox to carry it across the river. Near the finish line, the rat jumped off and won the race. That is why the rat is the first animal of the twelve.',
      qs: [
        {q: 'How did the rat cross the river?', o: ['It swam alone', 'The ox carried it', 'It flew', 'It took a boat'], a: 1},
        {q: 'Who won the race?', o: ['The ox', 'The tiger', 'The rat', 'The horse'], a: 2}
      ]
    },
    writing: {
      title: '介绍中国生肖',
      cn: '用 4 句话写生肖周期、自己的属相与喜欢的生肖文化',
      frames: [
        ['There are twelve animals in the Chinese zodiac.', '中国生肖有十二种动物。', ['There are twelve animals in the Chinese zodiac.', '中国生肖有十二种动物。']],
        ['My zodiac animal is the ___.', '我属……', ['My zodiac animal is the tiger.', '我属虎。']],
        ['The zodiac cycle is ___ years.', '生肖一轮是……年。', ['The zodiac cycle is 12 years.', '生肖一轮是十二年。']],
        ["I'm a big fan of ___ .", '我非常喜欢……', ["I'm a big fan of the Chinese zodiac.", '我非常喜欢中国生肖。']]
      ]
    }
  },
  {
    id: 8,
    title: 'Revision II',
    cn: '复习二 · 期末整合',
    lessons: 2,
    theme: '全册综合 · 期末冲刺',
    color: '#EF4444',
    words: [
      ['summer camp', '夏令营'], ['volunteer work', '志愿工作'], ['helmet', '头盔'],
      ['junk food', '垃圾食品'], ['fire safety', '消防安全'], ['BDS', '北斗系统'],
      ['railway', '铁路'], ['role model', '榜样'], ['scientist', '科学家'],
      ['storybook', '故事书'], ['protective clothes', '防护服'], ['reuse', '再利用'],
      ['Chinese zodiac', '中国生肖'], ['zodiac stamp', '生肖邮票'], ['collect', '收集'],
      ['won', '赢（过去式）'], ['wrote', '写（过去式）'], ['kept', '保持（过去式）'],
      ['brave', '勇敢的'], ['hard-working', '勤奋的'], ['colourful', '色彩丰富的']
    ],
    sentences: [
      ['Where did you go during the summer holiday?', '暑假期间你去哪里了？'],
      ['We should ride bikes safely.', '我们应该安全骑行。'],
      ['Technology makes learning easy.', '科技让学习变得简单。'],
      ['He invented sugar pills to save many children.', '他发明糖丸拯救了很多孩子。'],
      ['We can make bags from old jeans.', '我们可以用旧牛仔裤做包包。'],
      ['Special clothing keeps people safe and healthy.', '特殊服装保护人们安全健康。'],
      ['The rat won the race.', '老鼠赢得了比赛。'],
      ['What’s your zodiac animal?', '你的生肖是什么？']
    ],
    grammar: [
      {q: '— What ___ you do last summer? — I ___ a diary.', o: ['did / kept', 'do / keep', 'did / keep', 'did / keeping'], a: 0, e: '过去时问句 did + 原形，答句用 kept。', tag: '一般过去时' },
      {q: 'He ___ a great scientist and ___ sugar pills.', o: ['was / invented', 'is / invents', 'was / invent', 'were / invented'], a: 0, e: '人物生平用一般过去时：was / invented。', tag: '一般过去时' },
      {q: 'We ___ eat too much junk food.', o: ['should', 'shouldn’t', 'must', 'can'], a: 1, e: '提否定建议用 shouldn\'t + 原形。', tag: 'shouldn’t' },
      {q: 'The smart clothes ___ us cool or warm.', o: ['keep', 'keeps', 'keeping', 'kept'], a: 0, e: '主语 clothes 复数，用 keep；keep sb. + adj.。', tag: 'keep sb. + adj.' },
      {q: 'Special clothing ___ people safe and healthy.', o: ['keep', 'keeps', 'keeping', 'keeped'], a: 1, e: 'clothing 不可数作单数，用 keeps。', tag: '主谓一致' },
      {q: 'We can make bags ___ old jeans.', o: ['from', 'to', 'into', 'of'], a: 0, e: 'make A from B。', tag: 'make A from B' },
      {q: 'They ___ wrote good books for children.', o: ['both', 'all', 'every', 'each'], a: 0, e: '两者都用 both。', tag: 'both / all' },
      {q: 'Technology ___ our communication now.', o: ['is changing', 'changed', 'changes', 'change'], a: 0, e: 'now 提示现在进行时。', tag: '现在进行时' },
      {q: 'The rat ___ the race in the zodiac story.', o: ['win', 'won', 'wins', 'winning'], a: 1, e: '故事动作用过去式 won。', tag: '不规则过去式' },
      {q: 'It’s dangerous ___ in the river.', o: ['swim', 'to swim', 'swimming', 'swims'], a: 1, e: "It's + adj. + to do sth.", tag: "It's + adj. + to do" }
    ],
    phonics: [
      {q: 'are / air / ere 通常发什么音？', o: ['/eə/', '/ɪə/', '/ɔː/', '/eɪ/'], a: 0, e: 'care, share, chair, air, where → /eə/。', tag: '全册语音', underline: ['are', 'air', 'ere'] },
      {q: 'ore / oor 通常发什么音？', o: ['/ɔː/', '/eə/', '/ɪə/', '/ʌ/'], a: 0, e: 'more, store, door, floor → /ɔː/。', tag: '全册语音', underline: ['ore', 'oor'] },
      {q: 'ear 在 near 和 bear 中的发音分别是？', o: ['/ɪə/ 和 /eə/', '/eə/ 和 /ɪə/', '都是 /ɪə/', '都是 /ɔː/'], a: 0, e: 'near /ɪə/，bear /eə/，一词两读要辨析。', tag: 'ear 两读', underline: ['ear', 'near', 'bear'] },
      {q: 'pick up 属于哪种语音现象？', o: ['连读', '失去爆破', '单词重音', '句子重音'], a: 0, e: '辅音 + 元音自然连读。', tag: '连读', underline: ['pick up'] },
      {q: 'sit down 属于哪种语音现象？', o: ['失去爆破', '连读', '句子重音', '元音延长'], a: 0, e: '/t/ 在辅音 /d/ 前失去爆破。', tag: '失去爆破', underline: ['sit down'] }
    ],
    reading: {
      title: 'Our Wonderful Grade Six',
      text: 'This term we learned about summer holidays, safety, technology, famous people, clothes and the Chinese zodiac. Last month, our class made a poster about fire safety. We also read stories about role models. Next week we will have our final English exam. We should review every unit and help each other!',
      qs: [
        {q: 'What did the class make last month?', o: ['A zodiac stamp', 'A fire safety poster', 'A smart coat', 'A summer album'], a: 1},
        {q: 'What should they do before the final exam?', o: ['Review every unit', 'Play all day', 'Only read Unit 1', 'Forget the rules'], a: 0}
      ]
    },
    writing: {
      title: '期末三大命题',
      cn: '从三题中任选一题，用 5–8 句话完成（期末真题高频）',
      frames: [
        ['① My Role Model: ___ is my role model. He / She was ___.', '介绍一位榜样名人', ['Gu Fangzhou is my role model. He was a great scientist.', '顾方舟是我的榜样。他是一位伟大的科学家。']],
        ['② A Special Piece of Clothing: This is ___. It can ___.', '介绍一件特别的衣服', ['This is a smart coat. It can keep us warm.', '这是一件智能外套。它能让我们保暖。']],
        ['③ The Chinese Zodiac: My zodiac animal is ___. The cycle is ___.', '介绍中国生肖', ['My zodiac animal is the tiger. The cycle is 12 years.', '我属虎。生肖一轮是十二年。']]
      ]
    }
  }
];

// 全册语音专项汇总（用于「发音雷达」独立入口）
var PHONICS_ALL = [];
// 全册语法专项汇总（用于「时态红绿灯」独立入口）
var GRAMMAR_ALL = [];
// 全册词汇索引（用于打靶、拼写、错词本）
var WORD_INDEX = {};

UNITS.forEach(function (u) {
  u.words.forEach(function (w) {
    var key = w[0];
    if (!WORD_INDEX[key]) {
      WORD_INDEX[key] = { en: w[0], cn: w[1], unit: u.id };
    }
  });
  u.grammar.forEach(function (g) {
    GRAMMAR_ALL.push({ q: g.q, o: g.o, a: g.a, e: g.e, tag: g.tag, unit: u.id });
  });
  u.phonics.forEach(function (p) {
    PHONICS_ALL.push({ q: p.q, o: p.o, a: p.a, e: p.e, tag: p.tag, unit: u.id, underline: p.underline || null });
  });
});

module.exports = {
  UNITS: UNITS,
  PHONICS_ALL: PHONICS_ALL,
  GRAMMAR_ALL: GRAMMAR_ALL,
  WORD_INDEX: WORD_INDEX
};
