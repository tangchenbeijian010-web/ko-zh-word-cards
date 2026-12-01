/* 한중 단어 카드 / 韩中单词卡 — 학습 데이터
 * 모든 단어는 한국어·중국어 병기이며, 예문도 두 언어를 함께 제공합니다.
 * 所有单词均为韩中双语，例句也同时提供两种语言。
 */

const CATEGORIES = [
  { id: "all", ko: "전체", zh: "全部", icon: "🗂️" },
  { id: "daily", ko: "일상", zh: "日常", icon: "☀️" },
  { id: "travel", ko: "여행", zh: "旅行", icon: "✈️" },
  { id: "food", ko: "음식", zh: "饮食", icon: "🍚" },
  { id: "emotion", ko: "감정", zh: "情感", icon: "💛" },
  { id: "work", ko: "업무", zh: "工作", icon: "💼" },
  { id: "study", ko: "공부", zh: "学习", icon: "📚" }
];

const WORDS = [
  /* ---------- 일상 / 日常 ---------- */
  {
    id: "daily-1", cat: "daily",
    ko: "아침", zh: "早上", px: "zǎo shang",
    exKo: "아침에 커피를 마셔요.", exZh: "早上我喝咖啡。"
  },
  {
    id: "daily-2", cat: "daily",
    ko: "약속", zh: "约定", px: "yuē dìng",
    exKo: "우리 내일 약속이 있어요.", exZh: "我们明天有约。"
  },
  {
    id: "daily-3", cat: "daily",
    ko: "친구", zh: "朋友", px: "péng you",
    exKo: "친구와 영화를 봤어요.", exZh: "我和朋友看了电影。"
  },
  {
    id: "daily-4", cat: "daily",
    ko: "시간", zh: "时间", px: "shí jiān",
    exKo: "오늘은 시간이 없어요.", exZh: "今天没有时间。"
  },
  {
    id: "daily-5", cat: "daily",
    ko: "날씨", zh: "天气", px: "tiān qì",
    exKo: "오늘 날씨가 정말 좋아요.", exZh: "今天天气真好。"
  },
  {
    id: "daily-6", cat: "daily",
    ko: "전화", zh: "电话", px: "diàn huà",
    exKo: "도착하면 전화해 주세요.", exZh: "到了请给我打电话。"
  },
  {
    id: "daily-7", cat: "daily",
    ko: "집", zh: "家", px: "jiā",
    exKo: "오늘은 집에 일찍 가요.", exZh: "今天早点回家。"
  },
  {
    id: "daily-8", cat: "daily",
    ko: "돈", zh: "钱", px: "qián",
    exKo: "돈을 아껴 써야 해요.", exZh: "要省着花钱。"
  },

  /* ---------- 여행 / 旅行 ---------- */
  {
    id: "travel-1", cat: "travel",
    ko: "공항", zh: "机场", px: "jī chǎng",
    exKo: "공항까지 얼마나 걸려요?", exZh: "到机场要多久？"
  },
  {
    id: "travel-2", cat: "travel",
    ko: "호텔", zh: "酒店", px: "jiǔ diàn",
    exKo: "호텔을 미리 예약했어요.", exZh: "我提前订了酒店。"
  },
  {
    id: "travel-3", cat: "travel",
    ko: "표", zh: "票", px: "piào",
    exKo: "표를 두 장 주세요.", exZh: "请给我两张票。"
  },
  {
    id: "travel-4", cat: "travel",
    ko: "지도", zh: "地图", px: "dì tú",
    exKo: "지도를 보여 주세요.", exZh: "请给我看一下地图。"
  },
  {
    id: "travel-5", cat: "travel",
    ko: "여권", zh: "护照", px: "hù zhào",
    exKo: "여권을 잃어버렸어요.", exZh: "我的护照丢了。"
  },
  {
    id: "travel-6", cat: "travel",
    ko: "관광지", zh: "景点", px: "guān jǐng",
    exKo: "이 관광지가 아주 유명해요.", exZh: "这个景点很有名。"
  },
  {
    id: "travel-7", cat: "travel",
    ko: "예약", zh: "预订", px: "yù dìng",
    exKo: "예약을 취소하고 싶어요.", exZh: "我想取消预订。"
  },
  {
    id: "travel-8", cat: "travel",
    ko: "길", zh: "路", px: "lù",
    exKo: "길을 잃어서 도움이 필요해요.", exZh: "我迷路了，需要帮忙。"
  },

  /* ---------- 음식 / 饮食 ---------- */
  {
    id: "food-1", cat: "food",
    ko: "김치", zh: "泡菜", px: "pào cài",
    exKo: "김치가 조금 매워요.", exZh: "泡菜有点辣。"
  },
  {
    id: "food-2", cat: "food",
    ko: "밥", zh: "米饭", px: "mǐ fàn",
    exKo: "밥을 먹었어요.", exZh: "我吃了米饭。"
  },
  {
    id: "food-3", cat: "food",
    ko: "물", zh: "水", px: "shuǐ",
    exKo: "물 한 잔 주세요.", exZh: "请给我一杯水。"
  },
  {
    id: "food-4", cat: "food",
    ko: "커피", zh: "咖啡", px: "kā fēi",
    exKo: "저는 커피를 좋아해요.", exZh: "我喜欢咖啡。"
  },
  {
    id: "food-5", cat: "food",
    ko: "맛있다", zh: "好吃", px: "hǎo chī",
    exKo: "이 음식 정말 맛있어요.", exZh: "这个菜真好吃。"
  },
  {
    id: "food-6", cat: "food",
    ko: "메뉴", zh: "菜单", px: "cài dān",
    exKo: "메뉴를 보여 주세요.", exZh: "请给我看菜单。"
  },
  {
    id: "food-7", cat: "food",
    ko: "계산", zh: "结账", px: "jié zhàng",
    exKo: "여기 계산해 주세요.", exZh: "这里请结账。"
  },
  {
    id: "food-8", cat: "food",
    ko: "매운", zh: "辣", px: "là",
    exKo: "너무 매워서 못 먹어요.", exZh: "太辣了，吃不了。"
  },

  /* ---------- 감정 / 情感 ---------- */
  {
    id: "emotion-1", cat: "emotion",
    ko: "기쁘다", zh: "高兴", px: "gāo xìng",
    exKo: "만나서 정말 기뻐요.", exZh: "见到你很高兴。"
  },
  {
    id: "emotion-2", cat: "emotion",
    ko: "슬프다", zh: "难过", px: "nán guò",
    exKo: "오늘은 조금 슬퍼요.", exZh: "今天有点难过。"
  },
  {
    id: "emotion-3", cat: "emotion",
    ko: "화나다", zh: "生气", px: "shēng qì",
    exKo: "화나지 마세요.", exZh: "请不要生气。"
  },
  {
    id: "emotion-4", cat: "emotion",
    ko: "걱정", zh: "担心", px: "dān xīn",
    exKo: "걱정하지 마세요.", exZh: "别担心。"
  },
  {
    id: "emotion-5", cat: "emotion",
    ko: "감사하다", zh: "感谢", px: "gǎn xiè",
    exKo: "도와주셔서 감사해요.", exZh: "谢谢你的帮助。"
  },
  {
    id: "emotion-6", cat: "emotion",
    ko: "보고 싶다", zh: "想念", px: "xiǎng niàn",
    exKo: "고향이 보고 싶어요.", exZh: "我想念家乡。"
  },
  {
    id: "emotion-7", cat: "emotion",
    ko: "피곤하다", zh: "累", px: "lèi",
    exKo: "오늘은 너무 피곤해요.", exZh: "今天太累了。"
  },
  {
    id: "emotion-8", cat: "emotion",
    ko: "행복", zh: "幸福", px: "xìng fú",
    exKo: "행복한 하루였어요.", exZh: "是幸福的一天。"
  },

  /* ---------- 업무 / 工作 ---------- */
  {
    id: "work-1", cat: "work",
    ko: "회의", zh: "会议", px: "huì yì",
    exKo: "회의가 세 시에 있어요.", exZh: "会议三点开始。"
  },
  {
    id: "work-2", cat: "work",
    ko: "보고서", zh: "报告", px: "bào gào",
    exKo: "보고서를 다 작성했어요.", exZh: "报告已经写完了。"
  },
  {
    id: "work-3", cat: "work",
    ko: "마감", zh: "截止", px: "jié zhǐ",
    exKo: "마감이 내일이에요.", exZh: "明天截止。"
  },
  {
    id: "work-4", cat: "work",
    ko: "동료", zh: "同事", px: "tóng shì",
    exKo: "동료와 함께 협력해요.", exZh: "和同事一起合作。"
  },
  {
    id: "work-5", cat: "work",
    ko: "이메일", zh: "邮件", px: "yóu jiàn",
    exKo: "이메일을 방금 보냈어요.", exZh: "我刚发了邮件。"
  },
  {
    id: "work-6", cat: "work",
    ko: "계획", zh: "计划", px: "jì huà",
    exKo: "다음 달 계획을 세워요.", exZh: "制定下个月的计划。"
  },
  {
    id: "work-7", cat: "work",
    ko: "휴가", zh: "休假", px: "xiū jià",
    exKo: "다음 주에 휴가를 신청했어요.", exZh: "我申请了下周休假。"
  },
  {
    id: "work-8", cat: "work",
    ko: "급하다", zh: "着急", px: "zháo jí",
    exKo: "이 일이 정말 급해요.", exZh: "这件事很急。"
  },

  /* ---------- 공부 / 学习 ---------- */
  {
    id: "study-1", cat: "study",
    ko: "공부", zh: "学习", px: "xué xí",
    exKo: "매일 한 시간씩 공부해요.", exZh: "每天学习一个小时。"
  },
  {
    id: "study-2", cat: "study",
    ko: "시험", zh: "考试", px: "kǎo shì",
    exKo: "시험이 생각보다 어려웠어요.", exZh: "考试比想象中难。"
  },
  {
    id: "study-3", cat: "study",
    ko: "책", zh: "书", px: "shū",
    exKo: "저녁에 책을 읽어요.", exZh: "晚上我看书。"
  },
  {
    id: "study-4", cat: "study",
    ko: "질문", zh: "问题", px: "wèn tí",
    exKo: "질문이 하나 있어요.", exZh: "我有一个问题。"
  },
  {
    id: "study-5", cat: "study",
    ko: "대답", zh: "回答", px: "huí dá",
    exKo: "대답을 아주 잘했어요.", exZh: "回答得很好。"
  },
  {
    id: "study-6", cat: "study",
    ko: "연습", zh: "练习", px: "liàn xí",
    exKo: "매일 발음을 연습해요.", exZh: "每天练习发音。"
  },
  {
    id: "study-7", cat: "study",
    ko: "이해", zh: "理解", px: "lǐ jiě",
    exKo: "이제 이해했어요.", exZh: "我现在理解了。"
  },
  {
    id: "study-8", cat: "study",
    ko: "숙제", zh: "作业", px: "zuò yè",
    exKo: "숙제를 벌써 끝냈어요.", exZh: "作业已经做完了。"
  }
];
