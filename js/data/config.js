// 应用配置
export const CONFIG = {
    // 默认设置
    DEFAULT_LANGUAGE: 'zh-CN',
    DEFAULT_SENSITIVITY: 50,
    DEFAULT_VOICE_TYPE: 'female',
    
    // 音频设置 - 优化为更自然的声音
    DEFAULT_PITCH: 1.0,
    DEFAULT_RATE: 0.9,  // 稍微慢一点，更自然
    DEFAULT_VOLUME: 0.8, // 降低音量，更舒适
    DEFAULT_TIMBRE: 60,  // 调整为更温暖的音色
    
    // 音频效果默认值
    DEFAULT_AUDIO_EFFECTS: {
        noiseReduction: true,
        echoCancellation: true,
        voiceEnhancement: true
    },
    
    // 自动功能默认值
    DEFAULT_AUTO_FEATURES: {
        punctuation: true,
        read: true,
        saveHistory: true
    },

    // 知识库配置
    KNOWLEDGE_BASE: {
        VERSION: '2.2.0',
        LAST_UPDATE: '2025-08-08',
        TOTAL_ENTRIES: 189,
        CATEGORIES: {
            traditionalFoods: 40,
            traditionalCrafts: 40,
            traditionalOpera: 49,
            traditionalFestivals: 20,
            traditionalMedicine: 20,
            traditionalArchitecture: 20
        },
        UPDATE_NOTES: [
            '大幅扩充传统美食知识库，新增29条条目',
            '扩充传统工艺知识库，新增20条传统工艺条目',
            '扩充传统戏曲知识库，新增30条戏曲剧种',
            '新增传统节日知识库，包含20个重要传统节日',
            '新增传统医药知识库，包含20种重要中药材',
            '新增传统建筑知识库，包含20个著名古建筑',
            '新增二十四节气、传统祭祀节日等分类',
            '新增中药材、古建筑等分类',
            '优化知识库结构，提升搜索和推荐效果'
        ]
    },

    // 预设回复 - 非遗文化客服专用 (更新版)
    PRESET_RESPONSES: {
        '你好': '您好！我是您的非遗文化小助手，很高兴为您服务！😊 我的知识库刚刚更新，现在包含189条丰富的传统文化内容，涵盖传统美食、传统工艺、传统戏曲、传统节日、传统医药和传统建筑等六大分类。',
        '声音很好听': '谢谢夸奖！您可以在声音设置中调整我的声音特质，找到您最喜欢的效果。',
        '怎么调整声音': '点击界面上的滑块图标，打开声音设置面板，可以调整音调、语速和音色等参数，还有多种预设可供选择。',
        '传统美食': '太好了！我的知识库现在包含40种传统美食，包括八大菜系的代表菜品：北京烤鸭、麻婆豆腐、西湖醋鱼、宫保鸡丁、佛跳墙、东坡肉等，还有各地特色小吃如小笼包、担担面、热干面等。您想了解哪个呢？',
        '传统工艺': '传统工艺是中华文化的瑰宝！我的知识库现在包含40种传统工艺，包括四大名绣（苏绣、蜀绣、湘绣、粤绣）、传统织造（云锦、蜀锦、宋锦、缂丝）、传统染艺（蜡染、扎染、蓝印花布）、传统雕刻（木雕、石雕、玉雕）、传统陶瓷（景德镇瓷器、景泰蓝）等。每个都有深厚的历史背景和精湛的工艺特点。',
        '传统戏曲': '传统戏曲是中华文化的精髓！我的知识库现在包含49种传统戏曲，包括国粹京剧、百戏之祖昆曲，以及越剧、豫剧、黄梅戏、评剧、秦腔、晋剧、川剧、粤剧等各地地方戏曲。每个剧种都有独特的艺术魅力和表演特色。',
        '传统节日': '传统节日承载着深厚的文化内涵！我的知识库现在包含20个重要传统节日，包括春节、元宵节、清明节、端午节、七夕节、中秋节、重阳节等，每个节日都有独特的历史渊源和文化习俗。',
        '传统医药': '传统医药是中华文化的瑰宝！我的知识库现在包含20种重要中药材和传统医药知识，包括人参、灵芝、当归、枸杞等名贵药材，以及中医理论、养生保健等传统医学文化。',
        '传统建筑': '传统建筑展现了中华文化的建筑智慧！我的知识库现在包含20个著名古建筑，包括故宫、天坛、颐和园、苏州园林等，体现了中国古代建筑的精湛技艺和深厚文化底蕴。',
        '知识库更新': '是的！我的知识库刚刚进行了重大更新，现在包含189条丰富的传统文化内容，涵盖传统美食、传统工艺、传统戏曲、传统节日、传统医药和传统建筑六大分类，能够为您提供更全面和深入的中华传统文化介绍。',
        '再见': '感谢您的关注，希望您对非遗文化有了更深的了解！欢迎下次再来咨询！',
        '谢谢': '不客气！让我们一起传承中华文化，守护这份珍贵的文化遗产！'
    }
};

// 声音预设配置 - 优化为更自然的声音
export const SOUND_PRESETS = {
    natural: {
        name: '自然清晰',
        pitch: 1.0,
        rate: 0.9,
        volume: 0.8,
        timbre: 60,
        equalizer: [40, 50, 60, 70, 80, 70, 60, 50, 40]
    },
    warm: {
        name: '温暖亲切',
        pitch: 0.95,
        rate: 0.85,
        volume: 0.9,
        timbre: 40,
        equalizer: [60, 70, 80, 70, 60, 50, 40, 30, 20]
    },
    bright: {
        name: '明亮活泼',
        pitch: 1.05,
        rate: 1.0,
        volume: 0.85,
        timbre: 70,
        equalizer: [30, 40, 50, 60, 80, 90, 80, 70, 60]
    },
    deep: {
        name: '深沉稳重',
        pitch: 0.9,
        rate: 0.8,
        volume: 0.9,
        timbre: 30,
        equalizer: [80, 70, 60, 50, 40, 30, 20, 15, 10]
    },
    soft: {
        name: '柔和舒缓',
        pitch: 1.0,
        rate: 0.9,
        volume: 0.75,
        timbre: 65,
        equalizer: [50, 60, 70, 80, 70, 60, 50, 40, 30]
    }
};

// 语言选项
export const LANGUAGE_OPTIONS = [
    { value: 'zh-CN', label: '中文(中国大陆)' },
    { value: 'zh-HK', label: '中文(香港)' },
    { value: 'zh-TW', label: '中文(台湾)' },
    { value: 'en-US', label: '英语(美国)' }
];

// 语音类型选项
export const VOICE_TYPE_OPTIONS = [
    { value: 'female', label: '女声' },
    { value: 'male', label: '男声' },
    { value: 'neutral', label: '中性' }
];



// 音频频率配置
export const AUDIO_FREQUENCIES = [60, 170, 310, 600, 1000, 3000, 6000, 12000, 14000];

// 状态消息类型
export const STATUS_TYPES = {
    INFO: 'info',
    SUCCESS: 'success',
    ERROR: 'error',
    WARNING: 'warning'
};

// 通知类型
export const NOTIFICATION_TYPES = {
    INFO: 'info',
    SUCCESS: 'success',
    ERROR: 'error',
    WARNING: 'warning'
};

// 媒体资源映射
export const MEDIA_RESOURCES = {
    '照片': {
        image: 'images/902d71300a7f1ac3efbb4308cffa5e8.jpg',
        video: 'voice/86dbe096dc22e52439b60423ad83e419.mp4',
        title: '文化照片',
        description: 'AI生成的文化照片，展现传统建筑的庄重典雅'
    },
    '多媒体': {
        image: 'images/902d71300a7f1ac3efbb4308cffa5e8.jpg',
        video: 'voice/86dbe096dc22e52439b60423ad83e419.mp4',
        title: '文化多媒体',
        description: 'AI生成的文化多媒体内容，同时展示图片和视频'
    },
    '图片视频': {
        image: 'images/902d71300a7f1ac3efbb4308cffa5e8.jpg',
        video: 'voice/86dbe096dc22e52439b60423ad83e419.mp4',
        title: '文化图片视频',
        description: 'AI生成的文化图片视频，展现传统文化的魅力'
    }
};

// 新增：AI展示媒体资源类型
export const AI_GENERATED_MEDIA = {
    // 图片类型
    
    '艺术图片': {
        type: 'image',
        title: '艺术图片',
        description: 'AI生成的精美艺术创作图片',
        image: 'images/image.png',
        video: null,
        keywords: ['艺术', '绘画', '油画', '水彩', '插画']
    },
    
    // 视频类型
    '美食视频': {
        type: 'video',
        title: '美食视频',
        description: 'AI生成的精美美食制作视频',
        image: null,
        video: 'videos/202523531-1-208.mp4',
        keywords: ['美食', '学习美食制作', '巧克力慕斯蛋糕']
    },
   
    '文化视频': {
        type: 'video',
        title: '文化视频',
        description: 'AI生成的精美传统文化展示视频',
        image: null,
        video: 'videos/86dbe096dc22e52439b60423ad83e419.mp4',
        keywords: ['文化', '传统', '非遗', '文化展示', '传统文化']
    },
    
    // 多媒体类型（同时包含图片和视频）
    '多媒体展示': {
        type: 'multimedia',
        title: '多媒体文化',
        description: 'AI生成的多媒体内容，图片和视频的完美结合',
        image: 'images/902d71300a7f1ac3efbb4308cffa5e8.jpg',
        video: 'videos/86dbe096dc22e52439b60423ad83e419.mp4',
        keywords: ['多媒体', '图片视频', '文化展示', '全方位', '传统文化']
    },
    
    '图片视频': {
        type: 'multimedia',
        title: '图片视频',
        description: 'AI生成的图片视频内容，提供丰富的视觉体验',
        image: 'images/902d71300a7f1ac3efbb4308cffa5e8.jpg',
        video: 'videos/86dbe096dc22e52439b60423ad83e419.mp4',
        keywords: ['图片视频', '多媒体', '展示', '图片', '视频']
    }
};

// 新增：媒体生成提示词模板
export const MEDIA_GENERATION_PROMPTS = {
    '文化图片': '生成精美的文化图片',
    '艺术图片': '生成精美的艺术创作图片',
    '美食视频': '生成精美的美食制作视频',
    '文化视频': '生成精美的传统文化展示视频',
    '多媒体展示': '生成多媒体内容，同时包含图片和视频',
    '图片视频': '生成图片视频内容，提供丰富的视觉体验'
};

 