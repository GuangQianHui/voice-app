import { HERITAGE_KNOWLEDGE, FRIENDLY_DIALOGUE_TEMPLATES, RESPONSE_LOGIC, DIALECT_AND_TERMS } from '../data/heritageKnowledge.js';
import { CONFIG } from '../data/config.js';
import { fuzzyMatch } from '../utils/string-utils.js';
import { RecommendationSystem } from './recommendationSystem.js';
import { FileSystemResourceManager } from '../resources/fileSystemResourceManager.js';
import { ConversationHistoryManager } from './conversationHistory.js';

// 智能对话管理器
export class DialogueManager {
    constructor(historyManager = null) {
        // 移除本地的conversationHistory数组，使用统一的历史管理器
        // this.conversationHistory = []; // 已移除，避免重复记录
        this.historyManager = historyManager || new ConversationHistoryManager();
        this.currentContext = null;
        this.userPreferences = {
            tone: 'friendly',
            interests: [],
            dialectSupport: true
        };
        this.recommendationSystem = new RecommendationSystem();
        this.resourceLibrary = null; // 延迟初始化
        this.knowledgeBaseVersion = CONFIG.KNOWLEDGE_BASE.VERSION;
        this.lastUpdateCheck = Date.now();
        this.isInitialized = false;
        
        // 调试信息
        this.debugMode = true;
        this.debugLogArray = [];
        
        console.log('🎭 对话管理器构造函数执行');
    }

    // 调试日志方法
    debugLog(message, data = null) {
        if (!this.debugMode) return;
        
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = {
            timestamp,
            message,
            data,
            stack: new Error().stack.split('\n').slice(2, 5).join('\n')
        };
        
        this.debugLogArray.push(logEntry);
        console.log(`🔍 [对话调试] ${timestamp} - ${message}`, data || '');
        
        // 限制日志数量
        if (this.debugLogArray.length > 100) {
            this.debugLogArray = this.debugLogArray.slice(-50);
        }
    }

    // 获取调试日志
    getDebugLog() {
        return this.debugLogArray;
    }

    // 初始化对话管理器
    async init() {
        try {
            console.log('🔧 开始初始化对话管理器...');
            this.debugLog('开始初始化对话管理器');
            
            // 初始化资源库
            await this.initResourceLibrary();
            
            this.isInitialized = true;
            console.log('✅ 对话管理器初始化完成');
            this.debugLog('对话管理器初始化完成');
        } catch (error) {
            console.error('❌ 对话管理器初始化失败:', error);
            this.debugLog('对话管理器初始化失败', { error: error.message, stack: error.stack });
            // 即使初始化失败，也标记为已初始化，避免重复尝试
            this.isInitialized = true;
            throw error;
        }
    }

    // 初始化资源库
    async initResourceLibrary() {
        try {
            this.debugLog('开始初始化资源库');
            
            if (this.resourceLibrary && this.resourceLibrary.isInitialized) {
                console.log('资源库已经初始化');
                this.debugLog('资源库已经初始化，跳过重复初始化');
                return;
            }
            
            if (!this.resourceLibrary) {
                this.debugLog('创建新的文件系统资源管理器');
                this.resourceLibrary = new FileSystemResourceManager();
            }
            
            await this.resourceLibrary.init();
            console.log('资源库初始化成功');
            this.debugLog('资源库初始化成功');
            
            // 检查知识库更新
            await this.checkKnowledgeBaseUpdate();
        } catch (error) {
            console.error('资源库初始化失败:', error);
            this.debugLog('资源库初始化失败', { error: error.message });
            // 即使初始化失败，也继续执行，避免阻塞主要功能
        }
    }

    // 检查知识库更新
    async checkKnowledgeBaseUpdate() {
        try {
            this.debugLog('开始检查知识库更新');
            
            // 检查是否有新的知识库内容
            const hasNewContent = await this.detectNewKnowledgeContent();
            if (hasNewContent) {
                console.log('检测到知识库更新，版本:', this.knowledgeBaseVersion);
                this.debugLog('检测到知识库更新', { version: this.knowledgeBaseVersion });
                this.notifyKnowledgeBaseUpdate();
            } else {
                console.log('知识库内容检查完成，无需更新');
                this.debugLog('知识库内容检查完成，无需更新');
            }
        } catch (error) {
            console.error('检查知识库更新失败:', error);
            this.debugLog('检查知识库更新失败', { error: error.message });
            // 不抛出错误，避免影响主要功能
        }
    }

    // 检测新的知识库内容
    async detectNewKnowledgeContent() {
        if (!this.resourceLibrary) {
            console.log('资源库未初始化，跳过知识库内容检测');
            this.debugLog('资源库未初始化，跳过知识库内容检测');
            return false;
        }
        
        try {
            this.debugLog('开始检测知识库内容');
            
            // 检查资源库是否有getResourceCount方法
            if (typeof this.resourceLibrary.getResourceCount !== 'function') {
                console.warn('资源库不支持getResourceCount方法，跳过知识库内容检测');
                this.debugLog('资源库不支持getResourceCount方法，跳过检测');
                return false;
            }
            
            // 检查各个知识库类别的条目数量
            const foodCount = await this.resourceLibrary.getResourceCount('traditionalFoods');
            const craftCount = await this.resourceLibrary.getResourceCount('traditionalCrafts');
            const operaCount = await this.resourceLibrary.getResourceCount('traditionalOpera');
            
            const totalCount = foodCount + craftCount + operaCount;
            
            console.log('知识库内容统计:', { traditionalFoods: foodCount, traditionalCrafts: craftCount, traditionalOpera: operaCount });
            this.debugLog('知识库内容统计', { traditionalFoods: foodCount, traditionalCrafts: craftCount, traditionalOpera: operaCount, total: totalCount });
            
            // 检查是否有足够的内容
            const hasContent = totalCount > 0;
            console.log('知识库内容检测结果:', hasContent);
            this.debugLog('知识库内容检测结果', { hasContent, totalCount });
            
            return hasContent;
        } catch (error) {
            console.error('检测知识库内容失败:', error);
            this.debugLog('检测知识库内容失败', { error: error.message });
            return false;
        }
    }

    // 通知知识库更新
    notifyKnowledgeBaseUpdate() {
        try {
            this.debugLog('开始通知知识库更新');
            
            // 触发知识库更新事件
            const updateEvent = new CustomEvent('knowledgeBaseUpdate', {
                detail: {
                    version: this.knowledgeBaseVersion,
                    timestamp: Date.now(),
                    type: 'content_update'
                }
            });
            
            window.dispatchEvent(updateEvent);
            console.log('知识库更新事件已触发');
            this.debugLog('知识库更新事件已触发', { version: this.knowledgeBaseVersion });
        } catch (error) {
            console.error('通知知识库更新失败:', error);
            this.debugLog('通知知识库更新失败', { error: error.message });
        }
    }

    // 生成智能回复
    async generateResponse(userMessage) {
        try {
            this.debugLog('开始生成智能回复', { userMessage });
            console.log('生成智能回复，用户消息:', userMessage);
            
            // 预处理消息
            const processedMessage = this.preprocessMessage(userMessage);
            this.debugLog('消息预处理完成', { original: userMessage, processed: processedMessage });
            
            // 分析用户意图
            const intent = this.analyzeIntent(processedMessage);
            this.debugLog('意图分析完成', { intent });
            
            // 分析情感
            const emotion = this.analyzeEmotion(processedMessage);
            this.debugLog('情感分析完成', { emotion });
            
            // 分析上下文
            const context = this.analyzeContext(processedMessage);
            this.debugLog('上下文分析完成', { context });
            
            // 更新用户偏好
            this.updateUserPreferences(intent, processedMessage);
            this.debugLog('用户偏好更新完成', { preferences: this.userPreferences });
            
            // 生成个性化回复
            const response = await this.createPersonalizedResponse(intent, processedMessage);
            this.debugLog('个性化回复生成完成', { responseLength: response.length });
            
            // 显示相关资源
            await this.showRelevantResources(response, processedMessage);
            this.debugLog('相关资源显示完成');
            
            // 注意：对话历史记录已移至语音识别管理器统一处理
            // 这里不再重复记录，避免重复
            this.debugLog('对话历史由语音识别管理器统一处理，避免重复记录');
            
            console.log('智能回复生成完成，回复长度:', response.length);
            return response;
            
        } catch (error) {
            console.error('生成智能回复失败:', error);
            this.debugLog('生成智能回复失败', { error: error.message, stack: error.stack });
            
            // 返回友好的错误回复
            return '抱歉，我在处理您的请求时遇到了一些问题。请稍后再试，或者换个方式提问。';
        }
    }

    // 预处理用户消息
    preprocessMessage(message) {
        this.debugLog('开始预处理消息', { originalMessage: message });
        
        let processedMessage = message;
        
        // 方言词汇映射
        for (const [standard, variants] of Object.entries(DIALECT_AND_TERMS.dialects)) {
            for (const variant of variants) {
                if (processedMessage.includes(variant)) {
                    processedMessage = processedMessage.replace(variant, standard);
                    this.debugLog('方言词汇映射', { variant, standard, result: processedMessage });
                    break;
                }
            }
        }
        
        this.debugLog('消息预处理完成', { original: message, processed: processedMessage });
        return processedMessage;
    }

    // 分析用户意图
    analyzeIntent(message) {
        this.debugLog('开始分析用户意图', { message });
        
        const intent = {
            type: 'general',
            target: null,
            aspect: null,
            emotion: 'neutral',
            confidence: 0,
            context: null,
            recommendation: null
        };

        // 检查是否是问候
        if (this.isGreeting(message)) {
            intent.type = 'greeting';
            intent.confidence = 0.9;
            this.debugLog('检测到问候意图', { intent });
            return intent;
        }

        // 检查是否询问知识库更新
        if (this.isKnowledgeBaseUpdateQuery(message)) {
            intent.type = 'knowledge_update';
            intent.confidence = 0.95;
            this.debugLog('检测到知识库更新查询意图', { intent });
            return intent;
        }

        // 检查是否是推荐请求
        if (this.isRecommendationRequest(message)) {
            intent.type = 'recommendation';
            intent.confidence = 0.85;
            intent.recommendation = this.extractRecommendationCategory(message);
            this.debugLog('检测到推荐请求意图', { intent });
            return intent;
        }

        // 检查是否是比较请求
        if (this.isComparisonRequest(message)) {
            intent.type = 'comparison';
            intent.confidence = 0.8;
            intent.target = this.extractComparisonTargets(message);
            this.debugLog('检测到比较请求意图', { intent });
            return intent;
        }

        // 检查是否是详细查询
        if (this.isDetailedQuery(message)) {
            intent.type = 'detailed_query';
            intent.confidence = 0.75;
            intent.target = this.findTargetHeritage(message);
            intent.aspect = this.analyzeQueryAspect(message);
            this.debugLog('检测到详细查询意图', { intent });
            return intent;
        }

        // 通用查询
        intent.type = 'general_query';
        intent.confidence = 0.6;
        intent.target = this.findTargetHeritage(message);
        intent.aspect = this.analyzeQueryAspect(message);
        
        this.debugLog('意图分析完成', { intent });
        return intent;
    }

    // 分析情感
    analyzeEmotion(message) {
        this.debugLog('开始分析情感', { message });
        
        const emotionKeywords = {
            positive: ['喜欢', '爱', '好', '棒', '精彩', '有趣', '美丽', '神奇', '感动'],
            negative: ['讨厌', '不好', '糟糕', '失望', '无聊', '难看', '可怕'],
            curious: ['好奇', '想知道', '了解', '学习', '探索', '发现'],
            excited: ['激动', '兴奋', '期待', '迫不及待', '太棒了'],
            confused: ['不懂', '不明白', '困惑', '疑问', '为什么']
        };

        let detectedEmotion = 'neutral';
        let maxScore = 0;

        for (const [emotion, keywords] of Object.entries(emotionKeywords)) {
            const score = keywords.filter(keyword => message.includes(keyword)).length;
            if (score > maxScore) {
                maxScore = score;
                detectedEmotion = emotion;
            }
        }

        this.debugLog('情感分析完成', { detectedEmotion, score: maxScore });
        return detectedEmotion;
    }

    // 分析上下文 - 使用统一的历史管理器
    analyzeContext(message) {
        this.debugLog('开始分析上下文', { message });
        
        // 从统一的历史管理器获取历史记录
        const history = this.historyManager.getHistory();
        const userMessages = this.historyManager.getUserMessages();
        
        const context = {
            previousTopics: userMessages.slice(-3).map(entry => entry.message),
            currentFocus: null,
            userInterests: this.userPreferences.interests,
            conversationLength: history.length
        };

        // 分析当前焦点
        if (history.length > 0) {
            const lastEntry = history[history.length - 1];
            if (lastEntry.intent && lastEntry.intent.target) {
                context.currentFocus = lastEntry.intent.target;
            }
        }

        this.debugLog('上下文分析完成', { context });
        return context;
    }

    // 检查是否是知识库更新查询
    isKnowledgeBaseUpdateQuery(message) {
        const updateKeywords = ['更新', '升级', '版本', '最新', '新内容', '知识库'];
        const isUpdateQuery = updateKeywords.some(keyword => message.includes(keyword));
        this.debugLog('知识库更新查询检查', { message, isUpdateQuery });
        return isUpdateQuery;
    }

    // 检查是否是问候
    isGreeting(message) {
        const greetings = ['你好', '您好', '早上好', '下午好', '晚上好', '嗨', 'hi', 'hello'];
        const isGreeting = greetings.some(greeting => message.includes(greeting));
        this.debugLog('问候检查', { message, isGreeting });
        return isGreeting;
    }

    // 检查是否是推荐请求
    isRecommendationRequest(message) {
        const recommendationKeywords = ['推荐', '建议', '介绍', '推荐一些', '有什么好的'];
        const isRecommendation = recommendationKeywords.some(keyword => message.includes(keyword));
        this.debugLog('推荐请求检查', { message, isRecommendation });
        return isRecommendation;
    }

    // 检查是否是比较请求
    isComparisonRequest(message) {
        const comparisonKeywords = ['比较', '对比', '区别', '差异', '哪个更好', 'vs', '和'];
        const isComparison = comparisonKeywords.some(keyword => message.includes(keyword));
        this.debugLog('比较请求检查', { message, isComparison });
        return isComparison;
    }

    // 检查是否是详细查询
    isDetailedQuery(message) {
        const detailedKeywords = ['详细', '具体', '更多', '深入', '全面', '完整'];
        const isDetailed = detailedKeywords.some(keyword => message.includes(keyword));
        this.debugLog('详细查询检查', { message, isDetailed });
        return isDetailed;
    }

    // 查找目标文化遗产
    findTargetHeritage(message) {
        // 扩展的关键词映射，包含新的知识库内容
        const heritageKeywords = {
            // 传统美食 - 扩展版
            '北京烤鸭': ['北京烤鸭', '烤鸭', '全聚德'],
            '麻婆豆腐': ['麻婆豆腐', '麻婆', '豆腐'],
            '西湖醋鱼': ['西湖醋鱼', '醋鱼', '杭州菜'],
            '宫保鸡丁': ['宫保鸡丁', '宫保', '鸡丁'],
            '佛跳墙': ['佛跳墙', '坛子菜', '福建菜'],
            '东坡肉': ['东坡肉', '红烧肉', '苏东坡'],
            '白切鸡': ['白切鸡', '白斩鸡', '广东菜'],
            '糖醋里脊': ['糖醋里脊', '里脊', '鲁菜'],
            '红烧肉': ['红烧肉', '五花肉', '家常菜'],
            '水煮鱼': ['水煮鱼', '川菜', '麻辣鱼'],
            '回锅肉': ['回锅肉', '川菜', '青椒肉'],
            '清蒸鲈鱼': ['清蒸鲈鱼', '鲈鱼', '粤菜'],
            '辣子鸡': ['辣子鸡', '川菜', '干煸鸡'],
            '小笼包': ['小笼包', '上海', '包子'],
            '生煎包': ['生煎包', '上海', '煎包'],
            '担担面': ['担担面', '四川', '面条'],
            '热干面': ['热干面', '武汉', '面条'],
            '兰州拉面': ['兰州拉面', '兰州', '牛肉面'],
            '刀削面': ['刀削面', '山西', '面条'],
            '炸酱面': ['炸酱面', '北京', '面条'],
            '过桥米线': ['过桥米线', '云南', '米线'],
            '螺蛳粉': ['螺蛳粉', '广西', '米粉'],
            '沙县小吃': ['沙县小吃', '福建', '小吃'],
            '煎饼果子': ['煎饼果子', '天津', '煎饼'],
            '肉夹馍': ['肉夹馍', '陕西', '馍'],
            '凉皮': ['凉皮', '陕西', '凉菜'],
            '胡辣汤': ['胡辣汤', '河南', '汤'],
            '臭豆腐': ['臭豆腐', '湖南', '豆腐'],

            // 传统工艺 - 新增
            '景泰蓝': ['景泰蓝', '珐琅', '铜胎'],
            '苏绣': ['苏绣', '苏州', '刺绣'],
            '蜀绣': ['蜀绣', '四川', '刺绣'],
            '湘绣': ['湘绣', '湖南', '刺绣'],
            '粤绣': ['粤绣', '广东', '刺绣'],
            '云锦': ['云锦', '南京', '织锦'],
            '蜀锦': ['蜀锦', '四川', '织锦'],
            '宋锦': ['宋锦', '苏州', '织锦'],
            '缂丝': ['缂丝', '织造', '丝绸'],
            '香云纱': ['香云纱', '广东', '薯莨'],
            '蜡染': ['蜡染', '染艺', '蜡'],
            '扎染': ['扎染', '染艺', '扎线'],
            '蓝印花布': ['蓝印花布', '蓝靛', '染艺'],
            '木雕': ['木雕', '雕刻', '木材'],
            '石雕': ['石雕', '雕刻', '石材'],
            '玉雕': ['玉雕', '雕刻', '玉石'],
            '竹编': ['竹编', '编织', '竹篾'],
            '草编': ['草编', '编织', '草料'],
            '漆器': ['漆器', '漆艺', '天然漆'],
            '景德镇瓷器': ['景德镇瓷器', '瓷器', '青花'],
            '剪纸': ['剪纸', '民间艺术', '纸张'],
            '年画': ['年画', '民间艺术', '木版'],
            '泥塑': ['泥塑', '民间艺术', '泥土'],
            '面塑': ['面塑', '民间艺术', '面粉'],

            // 传统戏曲 - 新增
            '京剧': ['京剧', '国粹', '脸谱'],
            '昆曲': ['昆曲', '百戏之祖', '水磨调'],
            '越剧': ['越剧', '浙江', '才子佳人'],
            '豫剧': ['豫剧', '河南', '武戏'],
            '黄梅戏': ['黄梅戏', '安徽', '爱情戏'],
            '评剧': ['评剧', '北方', '现代戏'],
            '秦腔': ['秦腔', '陕西', '历史戏'],
            '晋剧': ['晋剧', '山西', '历史戏'],
            '河北梆子': ['河北梆子', '河北', '武戏'],
            '山东梆子': ['山东梆子', '山东', '历史戏'],
            '川剧': ['川剧', '四川', '变脸'],
            '粤剧': ['粤剧', '广东', '武戏'],
            '闽剧': ['闽剧', '福建', '现代戏'],
            '赣剧': ['赣剧', '江西', '历史戏'],
            '湘剧': ['湘剧', '湖南', '现代戏'],
            '桂剧': ['桂剧', '广西', '爱情戏'],
            '琼剧': ['琼剧', '海南', '现代戏'],
            '黔剧': ['黔剧', '贵州', '历史戏'],
            '滇剧': ['滇剧', '云南', '现代戏']
        };

        for (const [heritage, keywords] of Object.entries(heritageKeywords)) {
            if (keywords.some(keyword => message.includes(keyword))) {
                return heritage;
            }
        }

        return null;
    }

    // 分析查询方面
    analyzeQueryAspect(message) {
        const aspects = {
            '历史': ['历史', '由来', '起源', '背景', '故事'],
            '做法': ['做法', '制作', '工艺', '技法', '怎么做的'],
            '特点': ['特点', '特色', '特征', '风格', '特色'],
            '推荐': ['推荐', '介绍', '建议', '选择'],
            '比较': ['比较', '区别', '不同', '差异', '对比'],
            '文化': ['文化', '内涵', '意义', '价值'],
            '传承': ['传承', '保护', '发展', '现状']
        };

        for (const [aspect, keywords] of Object.entries(aspects)) {
            if (keywords.some(keyword => message.includes(keyword))) {
                return aspect;
            }
        }

        return 'general';
    }

    // 创建个性化回复
    async createPersonalizedResponse(intent, originalMessage) {
        this.debugLog('开始创建个性化回复', { intent, originalMessage });
        
        // 根据意图类型和情感状态生成回复
        switch (intent.type) {
            case 'greeting':
                this.debugLog('生成问候回复');
                return this.createGreetingResponse();
            case 'knowledge_update':
                this.debugLog('生成知识库更新回复');
                return this.createKnowledgeUpdateResponse();
            case 'detailed_query':
            case 'general_query':
                this.debugLog('生成查询回复');
                return await this.createQueryResponse(intent, originalMessage);
            case 'comparison':
                this.debugLog('生成比较回复');
                return await this.createComparisonResponse(intent, originalMessage);
            case 'recommendation':
                this.debugLog('生成推荐回复');
                return await this.createRecommendationResponse(intent, originalMessage);
            default:
                this.debugLog('生成通用回复');
                return this.createGeneralResponse(originalMessage, intent);
        }
    }

    // 创建问候回复 - 根据情感状态优化
    createGreetingResponse() {
        this.debugLog('创建问候回复');
        const greetings = FRIENDLY_DIALOGUE_TEMPLATES.greetings;
        const response = greetings[Math.floor(Math.random() * greetings.length)];
        this.debugLog('问候回复生成完成', { response });
        return response;
    }

    // 创建知识库更新回复 - 更加详细和有趣
    createKnowledgeUpdateResponse() {
        this.debugLog('创建知识库更新回复');
        const updateInfo = CONFIG.KNOWLEDGE_BASE;
        const response = `是的！我的知识库刚刚进行了重大更新！🎉 

📊 更新统计：
• 版本：${updateInfo.VERSION}
• 更新时间：${updateInfo.LAST_UPDATE}
• 总条目数：${updateInfo.TOTAL_ENTRIES}条

📈 更新内容：
• 传统美食：${updateInfo.CATEGORIES.traditionalFoods}条（新增37条）
• 传统工艺：${updateInfo.CATEGORIES.traditionalCrafts}条（全新添加）
• 传统戏曲：${updateInfo.CATEGORIES.traditionalOpera}条（新增19条）

🎯 现在我可以为您介绍更丰富的中华传统文化内容，包括四大名绣、传统织造、各地地方戏曲等精彩内容！

您想了解哪个方面呢？我保证让您大开眼界！😊`;
        
        this.debugLog('知识库更新回复生成完成', { responseLength: response.length });
        return response;
    }

    // 创建查询回复 - 根据情感和上下文优化
    async createQueryResponse(intent, originalMessage) {
        this.debugLog('开始创建查询回复', { intent, originalMessage });
        
        const { target, aspect, emotion, context } = intent;
        
        if (!target) {
            this.debugLog('未找到查询目标，生成引导回复');
            // 根据情感状态生成不同的引导回复
            const emotionGuides = {
                'curious': '您的好奇心让我很开心！请告诉我您想了解哪个传统文化项目，我会为您详细介绍！',
                'excited': '您的热情感染了我！请告诉我您想了解哪个传统文化项目，让我们一起探索！',
                'confused': '我理解您的困惑，请告诉我您想了解哪个传统文化项目，我会为您详细解释！',
                'positive': '您的向往让我很感动！请告诉我您想了解哪个传统文化项目，让您更深入地了解！',
                'default': '请告诉我您想了解哪个传统文化项目，我会为您详细介绍！'
            };
            
            const response = emotionGuides[emotion] || emotionGuides['default'];
            this.debugLog('引导回复生成完成', { emotion, response });
            return response;
        }
        
        this.debugLog('查询目标分析', { target, aspect, emotion, context });
        console.log('查询目标:', target, '方面:', aspect, '情感:', emotion, '上下文:', context);
        
        // 首先尝试从原有知识库获取信息
        let heritage = HERITAGE_KNOWLEDGE.traditionalFoods[target] ||
                      HERITAGE_KNOWLEDGE.traditionalCrafts[target] ||
                      HERITAGE_KNOWLEDGE.traditionalOpera[target];
        
        if (heritage) {
            this.debugLog('从原有知识库找到信息', { target, heritageName: heritage.name });
            console.log('从原有知识库找到信息:', heritage.name);
            const response = this.createDetailedResponse(heritage, aspect, emotion, context);
            this.debugLog('详细回复生成完成', { responseLength: response.length });
            return response;
        }
        
        // 如果原有知识库没有，尝试从资源库获取
        if (this.resourceLibrary) {
            try {
                this.debugLog('尝试从资源库获取信息', { target });
                const resource = this.resourceLibrary.getResource('traditionalFoods', target) ||
                               this.resourceLibrary.getResource('traditionalCrafts', target) ||
                               this.resourceLibrary.getResource('traditionalOpera', target);
                
                if (resource) {
                    this.debugLog('从资源库找到信息', { target, resourceTitle: resource.title || resource.name });
                    console.log('从资源库找到信息:', resource.title || resource.name);
                    const response = this.createDetailedResponse(resource, aspect, emotion, context);
                    this.debugLog('资源库详细回复生成完成', { responseLength: response.length });
                    return response;
                } else {
                    this.debugLog('资源库中未找到目标信息', { target });
                }
            } catch (error) {
                console.error('从资源库获取信息失败:', error);
                this.debugLog('从资源库获取信息失败', { error: error.message });
            }
        }

        // 获取真实的资源数量
        let totalResources = 0;
        if (this.resourceLibrary && this.resourceLibrary.resources) {
            for (const category in this.resourceLibrary.resources) {
                if (this.resourceLibrary.resources[category]) {
                    totalResources += Object.keys(this.resourceLibrary.resources[category]).length;
                }
            }
        }
        
        this.debugLog('资源统计', { totalResources });
        
        // 如果没有资源库数据，使用默认值
        if (totalResources === 0) {
            totalResources = 50; // 默认值
        }

        // 生成友好的回复
        const response = `诶，欢迎来到非遗文化世界！我的知识库包含${totalResources}条精彩内容，您想了解哪个方面呢？我都有点小激动了！🌟

我可以为您介绍：
🍜 传统美食 - 各地特色小吃、传统烹饪技艺
🎨 传统工艺 - 刺绣、陶瓷、木雕等精美工艺
🎭 传统戏曲 - 京剧、昆曲、地方戏曲等艺术瑰宝

请告诉我您感兴趣的具体项目，我会为您详细介绍！`;
        
        this.debugLog('通用查询回复生成完成', { responseLength: response.length, totalResources });
        return response;
    }

    // 创建比较回复
    async createComparisonResponse(intent, originalMessage) {
        const targets = this.extractComparisonTargets(originalMessage);
        if (targets.length < 2) {
            return this.createGeneralResponse(originalMessage);
        }
        
        let response = `让我为您比较一下${targets[0]}和${targets[1]}的特点：\n\n`;
        
        for (const target of targets) {
            const heritage = this.findHeritageInfo(target);
            if (heritage) {
                response += `**${heritage.name}**：\n`;
                response += `- 历史：${heritage.history}\n`;
                response += `- 特点：${heritage.features}\n`;
                response += `- 趣味知识：${heritage.funFact}\n\n`;
            }
        }
        
        return response;
    }

    // 创建推荐回复
    async createRecommendationResponse(intent, originalMessage) {
        const category = intent.recommendation || this.extractRecommendationCategory(originalMessage);
        const recommendations = await this.getRecommendations(category);
        
        let response = `根据您的兴趣，我为您推荐以下${category}：\n\n`;
        
        recommendations.forEach((item, index) => {
            response += `${index + 1}. **${item.name}**\n`;
            response += `   ${item.features}\n`;
            response += `   ${item.funFact}\n\n`;
        });
        
        return response;
    }

    // 提取比较目标
    extractComparisonTargets(message) {
        const targets = [];
        const heritageNames = Object.keys(HERITAGE_KNOWLEDGE.traditionalFoods)
            .concat(Object.keys(HERITAGE_KNOWLEDGE.traditionalCrafts))
            .concat(Object.keys(HERITAGE_KNOWLEDGE.traditionalOpera));
        
        for (const name of heritageNames) {
            if (message.includes(name)) {
                targets.push(name);
            }
        }
        
        return targets;
    }

    // 提取推荐类别
    extractRecommendationCategory(message) {
        if (message.includes('美食') || message.includes('菜') || message.includes('吃')) {
            return '传统美食';
        } else if (message.includes('工艺') || message.includes('制作') || message.includes('手工')) {
            return '传统工艺';
        } else if (message.includes('戏曲') || message.includes('戏剧') || message.includes('表演')) {
            return '传统戏曲';
        }
        return '传统美食'; // 默认推荐美食
    }

    // 获取推荐
    async getRecommendations(category) {
        const recommendations = [];
        
        switch (category) {
            case '传统美食':
                recommendations.push(
                    HERITAGE_KNOWLEDGE.traditionalFoods['北京烤鸭'],
                    HERITAGE_KNOWLEDGE.traditionalFoods['麻婆豆腐'],
                    HERITAGE_KNOWLEDGE.traditionalFoods['西湖醋鱼']
                );
                break;
            case '传统工艺':
                recommendations.push(
                    HERITAGE_KNOWLEDGE.traditionalCrafts['景泰蓝'],
                    HERITAGE_KNOWLEDGE.traditionalCrafts['苏绣']
                );
                break;
            case '传统戏曲':
                recommendations.push(
                    HERITAGE_KNOWLEDGE.traditionalOpera['京剧'],
                    HERITAGE_KNOWLEDGE.traditionalOpera['昆曲']
                );
                break;
        }
        
        return recommendations;
    }

    // 创建详细回复 - 大幅优化，更加自然生动
    createDetailedResponse(heritage, aspect, emotion = 'neutral', context = null) {
        console.log('创建详细回复，heritage:', heritage, 'aspect:', aspect, 'emotion:', emotion, 'context:', context);
        
        // 确保heritage对象存在且有有效数据
        if (!heritage) {
            console.warn('heritage对象为空');
            return '哎呀，抱歉！我暂时找不到相关信息。要不您试试问问我其他的传统文化项目？比如北京烤鸭、景泰蓝或者京剧什么的！😊';
        }
        
        // 获取heritage的名称，优先使用title，然后是name
        const heritageName = heritage.title || heritage.name || '这个传统文化项目';
        let aspectText = aspect || '详细信息';
        let mainContent = '';
        
        // 根据查询方面生成更丰富、更自然的内容
        switch (aspect) {
            case '历史':
                mainContent = heritage.history || heritage.content || '哇！这个项目的历史可真是源远流长呢！从古至今，它承载着无数代人的智慧和心血，真的是中华文化的瑰宝！';
                break;
            case '做法':
                mainContent = heritage.technique || heritage.content || '哈哈，说起制作工艺，那可真是门技术活！需要师傅们多年的经验和精湛的技艺，每一个步骤都马虎不得呢！';
                break;
            case '特点':
                mainContent = heritage.features || heritage.content || '诶，您知道吗？这个项目最特别的地方就是它的独特性！每一个细节都体现了中华文化的精髓，真的是太棒了！';
                break;
            case '推荐':
                mainContent = `哇！我强烈推荐您一定要了解${heritageName}！${heritage.funFact || heritage.content || '这真的是中华文化的瑰宝，错过就太可惜了！'}`;
                break;
            case '比较':
                mainContent = `哈哈，说起比较，那可就有意思了！让我来为您详细对比一下${heritageName}与其他同类项目的异同，保证让您大开眼界！`;
                break;
            case '文化':
                mainContent = heritage.content || heritage.history || '哇！这个项目承载的文化内涵可真是深厚呢！每一个细节都蕴含着深刻的文化意义，真的是太震撼了！';
                break;
            case '传承':
                mainContent = `诶，说起${heritageName}的传承，那可真是个感人的故事！${heritage.content || heritage.history || '需要一代代人的努力来保护和传承，真的是太不容易了！'}`;
                break;
            case '起源':
                mainContent = heritage.history || heritage.content || '哈哈，说起起源，那可真是个有趣的故事！这个项目有着悠久的历史渊源，每一个细节都充满了传奇色彩！';
                break;
            case '工艺':
                mainContent = heritage.technique || heritage.content || '哇！制作工艺可真是精湛呢！每一个步骤都体现了传统技艺的精髓，真的是太厉害了！';
                break;
            case '特色':
                mainContent = heritage.features || heritage.content || '诶，您知道吗？这个项目最吸引人的就是它的特色！具有独特的文化特色和艺术魅力，真的是太棒了！';
                break;
            case '价值':
                mainContent = `${heritageName}的价值可真是不可估量呢！具有很高的艺术价值和文化价值，${heritage.content || heritage.history || '真的是中华文化的重要组成部分！'}`;
                break;
            case '发展':
                mainContent = `${heritageName}的发展历程可真是有意思呢！${heritage.history || heritage.content || '见证了中华文化的发展，每一个阶段都充满了故事！'}`;
                break;
            case '保护':
                mainContent = `诶，说起${heritageName}的保护，那可真是个重要的话题！${heritage.content || heritage.history || '需要我们共同努力来传承和保护，真的是太重要了！'}`;
                break;
            case '创新':
                mainContent = `${heritageName}在现代的发展可真是令人惊喜呢！${heritage.content || heritage.history || '有很多创新和发展，体现了传统文化的生命力！'}`;
                break;
            default:
                mainContent = heritage.content || heritage.history || heritage.technique || heritage.features || '哇！这个项目可真是中华传统文化的重要组成部分呢！每一个细节都充满了魅力！';
        }
        
        // 根据情感状态生成更自然、更生动的回复开头
        let responseStarter = '';
        if (emotion === '好奇') {
            const curiousStarters = [
                `哇！您的好奇心让我超级开心！让我来为您详细介绍一下「${heritageName}」的${aspectText}吧！😊`,
                `哈哈，您的好奇心让我很感动呢！让我来为您揭秘「${heritageName}」的${aspectText}！🤩`,
                `诶，您的好奇心让我很欣赏！让我来为您详细介绍「${heritageName}」的${aspectText}！✨`,
                `哇哦！您的好奇心让我都有点小兴奋了！让我来为您揭秘「${heritageName}」的${aspectText}！🎯`
            ];
            responseStarter = curiousStarters[Math.floor(Math.random() * curiousStarters.length)];
        } else if (emotion === '兴奋') {
            const excitedStarters = [
                `哇！您的热情感染了我！让我来为您分享「${heritageName}」的${aspectText}！🌟`,
                `哈哈，您的兴奋让我很开心呢！让我来为您介绍「${heritageName}」的${aspectText}！💫`,
                `诶，您的热情让我很感动！让我来为您详细讲解「${heritageName}」的${aspectText}！🎊`,
                `哇哦！您的兴奋让我都有点小激动了！让我来为您分享「${heritageName}」的${aspectText}！🏆`
            ];
            responseStarter = excitedStarters[Math.floor(Math.random() * excitedStarters.length)];
        } else if (emotion === '困惑') {
            const confusedStarters = [
                `诶，我理解您的困惑！让我来为您详细解释「${heritageName}」的${aspectText}吧！😊`,
                `哈哈，您的困惑我理解！让我来为您详细说明「${heritageName}」的${aspectText}！🤗`,
                `哇，我明白您的疑惑！让我来为您详细讲解「${heritageName}」的${aspectText}！✨`,
                `诶，您的困惑让我很理解！让我来为您揭秘「${heritageName}」的${aspectText}！💡`
            ];
            responseStarter = confusedStarters[Math.floor(Math.random() * confusedStarters.length)];
        } else {
            const normalStarters = [
                `哇！很高兴为您介绍「${heritageName}」的${aspectText}！😊`,
                `哈哈，让我来为您详细介绍一下「${heritageName}」的${aspectText}吧！✨`,
                `诶，关于「${heritageName}」的${aspectText}，这里有很多精彩的内容呢！🌟`,
                `哇哦！「${heritageName}」的${aspectText}很有意思，让我来为您分享！💫`,
                `哈哈，我很乐意为您介绍「${heritageName}」的${aspectText}！🎯`
            ];
            responseStarter = normalStarters[Math.floor(Math.random() * normalStarters.length)];
        }
        
        // 构建完整回复
        let response = `${responseStarter}\n\n${mainContent}`;
        
        // 添加有趣小知识，更加生动
        if (heritage.funFact) {
            response += `\n\n💡 有趣小知识：${heritage.funFact}`;
        }
        
        // 添加关键词信息
        if (heritage.keywords && heritage.keywords.length > 0) {
            response += `\n\n🏷️ 相关标签：${heritage.keywords.join('、')}`;
        }
        
        // 根据上下文和情感状态生成更自然的结尾
        let responseEnder = '';
        if (context === '继续') {
            const continueEnders = [
                `\n\n哇！既然您对这个话题这么感兴趣，您还想了解${heritageName}的哪个方面呢？我都有点小兴奋了呢！😊`,
                `\n\n哈哈，基于您的问题，您还想了解${heritageName}的哪些相关内容呢？我这里有好多精彩内容等着您！✨`,
                `\n\n诶，既然您想继续了解，您还想知道${heritageName}的什么内容呢？我都有点小激动了！🌟`
            ];
            responseEnder = continueEnders[Math.floor(Math.random() * continueEnders.length)];
        } else if (context === '深入') {
            const deepEnders = [
                `\n\n哇！既然您想深入了解，您还想了解${heritageName}的哪个方面呢？我都有点小兴奋了呢！🎯`,
                `\n\n哈哈，基于您的深度需求，您还想了解${heritageName}的哪些详细内容呢？我这里有好多深度内容！💫`,
                `\n\n诶，既然您想深度了解，您还想知道${heritageName}的什么详细内容呢？我都有点小激动了！🏆`
            ];
            responseEnder = deepEnders[Math.floor(Math.random() * deepEnders.length)];
        } else if (emotion === '好奇') {
            const curiousEnders = [
                `\n\n哇！您对${heritageName}还有什么好奇的地方吗？我很乐意为您详细介绍！我都有点小兴奋了呢！😊`,
                `\n\n哈哈，如果您对${heritageName}还有其他想了解的内容，随时告诉我！我这里有好多精彩内容！✨`,
                `\n\n诶，您对${heritageName}还有什么想探索的地方吗？我很乐意为您解答！我都有点小激动了！🌟`
            ];
            responseEnder = curiousEnders[Math.floor(Math.random() * curiousEnders.length)];
        } else if (emotion === '兴奋') {
            const excitedEnders = [
                `\n\n哇！您的热情让我很感动！您还想了解${heritageName}的什么内容呢？我都有点小兴奋了呢！💫`,
                `\n\n哈哈，您的兴奋感染了我！您还想了解${heritageName}的哪些方面呢？我这里有好多精彩内容！🎊`,
                `\n\n诶，您的热情让我很开心！您还想了解${heritageName}的什么内容呢？我都有点小激动了！🏆`
            ];
            responseEnder = excitedEnders[Math.floor(Math.random() * excitedEnders.length)];
        } else {
            const normalEnders = [
                `\n\n哇！您对${heritageName}还有什么想了解的吗？我很乐意为您详细介绍！我都有点小兴奋了呢！😊`,
                `\n\n哈哈，如果您想了解更多关于${heritageName}的内容，随时告诉我！我这里有好多精彩内容！✨`,
                `\n\n诶，希望这个介绍让您满意！还有什么其他传统文化想了解的吗？我都有点小激动了！🌟`,
                `\n\n哇哦！这就是${heritageName}的精彩内容！您还想了解其他传统文化吗？我这里有好多精彩内容！💫`,
                `\n\n哈哈，感谢您的关注！如果您对${heritageName}还有其他问题，我很乐意为您解答！我都有点小兴奋了呢！🎯`
            ];
            responseEnder = normalEnders[Math.floor(Math.random() * normalEnders.length)];
        }
        
        response += responseEnder;
        
        return response;
    }

    // 创建通用回复 - 大幅优化，更加自然生动
    createGeneralResponse(message, intent) {
        try {
            // 获取真实的资源数量
            let totalResources = 0;
            if (this.resourceLibrary && this.resourceLibrary.resources) {
                for (const category in this.resourceLibrary.resources) {
                    if (this.resourceLibrary.resources[category]) {
                        totalResources += Object.keys(this.resourceLibrary.resources[category]).length;
                    }
                }
            }
            
            // 如果没有资源库数据，使用默认值
            if (totalResources === 0) {
                totalResources = 79; // 基于实际知识库文件中的资源数量
            }
            
            const emotion = intent?.emotion || 'neutral';
            const context = intent?.context || null;
            
            // 根据情感状态生成更自然、更生动的通用回复
            const emotionResponses = {
                '好奇': [
                    `哇！您的好奇心让我超级开心！我的知识库包含${totalResources}条有趣的传统文化内容，您可以问我北京烤鸭、景泰蓝、京剧什么的，我都有好多精彩故事要分享呢！😊`,
                    `哈哈，您的好奇心让我很感动呢！我这里有${totalResources}条丰富的传统文化知识，您想了解什么都可以问我！我都有点小兴奋了呢！🤩`,
                    `诶，您的好奇心让我很欣赏！我的知识库刚刚更新，包含${totalResources}条精彩内容，您想了解哪个方面呢？我都有点小激动了！✨`
                ],
                '兴奋': [
                    `哇！您的热情感染了我！我的知识库包含${totalResources}条精彩的传统文化内容，让我们一起探索吧！我都有点小兴奋了呢！🌟`,
                    `哈哈，您的兴奋让我很开心呢！我这里有${totalResources}条丰富的传统文化知识，您想了解哪个方面呢？我都有点小激动了！💫`,
                    `诶，您的热情让我很感动！我的知识库刚刚更新，包含${totalResources}条精彩内容，您想了解什么？我都有点小兴奋了呢！🎊`
                ],
                '困惑': [
                    `诶，我理解您的困惑！让我来为您介绍一下我的功能吧！我可以为您介绍各种传统文化项目，比如传统美食、传统工艺、传统戏曲什么的，我都有${totalResources}条精彩内容呢！😊`,
                    `哈哈，您的困惑我理解！让我来为您详细说明一下。我的知识库包含${totalResources}条丰富的传统文化内容，您想了解哪个方面呢？我都有点小兴奋了呢！🤗`,
                    `哇，我明白您的疑惑！让我来为您介绍一下。我可以为您详细介绍各种传统文化项目，您想了解什么？我都有${totalResources}条精彩内容等着您呢！✨`
                ],
                '向往': [
                    `哇！您的向往让我很感动呢！我的知识库包含${totalResources}条精彩的传统文化内容，让您更深入地了解中华文化！我都有点小兴奋了呢！🌟`,
                    `哈哈，您的向往让我很欣慰！我这里有${totalResources}条丰富的传统文化知识，让您更深入地了解中华文化的瑰宝！我都有点小激动了！💫`,
                    `诶，您的向往让我很开心！我的知识库刚刚更新，包含${totalResources}条精彩内容，让您更深入地了解传统文化！我都有点小兴奋了呢！🎯`
                ],
                'default': [
                    `哇！我的知识库刚刚更新，现在包含${totalResources}条丰富的传统文化内容呢！您可以问我传统美食、传统工艺、传统戏曲什么的，我都有好多精彩故事要分享！😊`,
                    `哈哈，很高兴为您服务！我的知识库包含${totalResources}条传统文化内容，您可以问我北京烤鸭、景泰蓝、京剧什么的，我都有点小兴奋了呢！✨`,
                    `诶，欢迎来到非遗文化世界！我的知识库包含${totalResources}条精彩内容，您想了解哪个方面呢？我都有点小激动了！🌟`
                ]
            };
            
            const responses = emotionResponses[emotion] || emotionResponses['default'];
            const baseResponse = responses[Math.floor(Math.random() * responses.length)];
            
            // 根据上下文添加更自然的额外信息
            if (context === '继续') {
                return `${baseResponse}\n\n哇！既然您想继续了解，您可以问我更多相关内容！我都有点小兴奋了呢！😊`;
            } else if (context === '深入') {
                return `${baseResponse}\n\n哈哈，既然您想深入了解，我可以为您详细介绍任何感兴趣的内容！我都有点小激动了！🎯`;
            } else if (context === '扩展') {
                return `${baseResponse}\n\n诶，基于您的需求，我可以为您扩展介绍更多相关内容！我都有点小兴奋了呢！💫`;
            } else {
                return baseResponse;
            }
            
        } catch (error) {
            console.error('创建通用回复时出错:', error);
            return '哎呀，抱歉！我现在遇到了一些技术问题。不过我的知识库包含丰富的传统文化内容，您可以问我任何感兴趣的内容！我都有点小兴奋了呢！😊';
        }
    }

    // 显示相关资源
    async showRelevantResources(aiResponse, userQuery) {
        try {
            this.debugLog('开始显示相关资源', { userQuery, aiResponseLength: aiResponse.length });
            
            // 确保资源库已初始化
            if (!this.resourceLibrary) {
                this.debugLog('资源库未初始化，开始初始化');
                await this.initResourceLibrary();
            }

            // 查找相关资源
            let resources = [];
            if (this.resourceLibrary) {
                this.debugLog('开始搜索相关资源', { userQuery });
                resources = this.resourceLibrary.searchResources(userQuery);
                this.debugLog('资源搜索完成', { foundCount: resources ? resources.length : 0 });
            }

            // 如果没有找到相关资源，谨慎回退：仅当查询为泛化请求时才回退到“传统”
            if (!resources || resources.length === 0) {
                const removeGenericWords = (text = '') => {
                    const patterns = [
                        /(图片|照片|图像|相片|视频|影片|资料|文档|pdf)/gi,
                        /(给我看看|我想看看|展示一下|请展示|请给我|给我|看看|展示|看一下|看下)/gi,
                        /(相关|一下|的|一个|些)/gi
                    ];
                    let cleaned = text;
                    for (const p of patterns) cleaned = cleaned.replace(p, '');
                    return cleaned.replace(/\s+/g, ' ').trim();
                };

                const cleanedQuery = removeGenericWords(userQuery || '');
                const isGeneric = cleanedQuery.length === 0; // 仅含“图片/视频/看看”等泛词

                if (isGeneric && this.resourceLibrary) {
                    this.debugLog('未找到具体资源，且查询为泛化请求，回退到默认资源');
                    console.log('没有找到具体资源，回退到默认资源: 传统');
                    resources = this.resourceLibrary.searchResources('传统');
                    this.debugLog('默认资源搜索完成', { foundCount: resources ? resources.length : 0 });
                } else {
                    this.debugLog('未找到资源且查询为具体请求，不回退以避免误导结果');
                }
            }

            // 触发资源显示事件（即使没有找到资源也要显示面板）
            const eventDetail = {
                query: userQuery,
                resources: resources || [],
                response: aiResponse,
                hasResources: resources && resources.length > 0
            };
            
            this.debugLog('准备触发资源显示事件', eventDetail);
            
            const event = new CustomEvent('showResources', {
                detail: eventDetail
            });
            document.dispatchEvent(event);
            
            console.log('资源显示事件已触发，资源数量:', resources ? resources.length : 0);
            this.debugLog('资源显示事件已触发', { resourceCount: resources ? resources.length : 0 });
        } catch (error) {
            console.error('显示相关资源失败:', error);
            this.debugLog('显示相关资源失败', { error: error.message, stack: error.stack });
            
            // 即使出错也要尝试显示面板
            const event = new CustomEvent('showResources', {
                detail: {
                    query: userQuery,
                    resources: [],
                    response: aiResponse,
                    hasResources: false,
                    error: error.message
                }
            });
            document.dispatchEvent(event);
            this.debugLog('错误情况下仍触发资源显示事件');
        }
    }

    // 更新用户偏好
    updateUserPreferences(intent, message) {
        this.debugLog('开始更新用户偏好', { intent, message });
        
        // 分析用户兴趣
        if (intent.target) {
            if (!this.userPreferences.interests.includes(intent.target)) {
                this.userPreferences.interests.push(intent.target);
                this.debugLog('添加用户兴趣', { newInterest: intent.target });
            }
        }
        
        // 分析用户语气偏好
        const toneKeywords = {
            'formal': ['请问', '请教', '麻烦'],
            'casual': ['哈哈', '嘿嘿', '哦'],
            'enthusiastic': ['太棒了', '好厉害', '真不错']
        };
        
        for (const [tone, keywords] of Object.entries(toneKeywords)) {
            if (keywords.some(keyword => message.includes(keyword))) {
                this.userPreferences.tone = tone;
                this.debugLog('更新用户语气偏好', { tone });
                break;
            }
        }
        
        this.debugLog('用户偏好更新完成', { preferences: this.userPreferences });
    }

    // 查找文化遗产信息
    findHeritageInfo(name) {
        this.debugLog('开始查找文化遗产信息', { name });
        
        // 在所有知识库中查找
        const allHeritage = {
            ...HERITAGE_KNOWLEDGE.traditionalFoods,
            ...HERITAGE_KNOWLEDGE.traditionalCrafts,
            ...HERITAGE_KNOWLEDGE.traditionalOpera
        };
        
        // 精确匹配
        if (allHeritage[name]) {
            this.debugLog('精确匹配找到文化遗产', { name, found: allHeritage[name].name });
            return allHeritage[name];
        }
        
        // 模糊匹配
        for (const [key, heritage] of Object.entries(allHeritage)) {
            if (fuzzyMatch(name, heritage.name) || fuzzyMatch(name, key)) {
                this.debugLog('模糊匹配找到文化遗产', { name, matched: heritage.name });
                return heritage;
            }
        }
        
        this.debugLog('未找到文化遗产信息', { name });
        return null;
    }
} 
