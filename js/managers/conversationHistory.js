// 对话历史管理器
export class ConversationHistoryManager {
    constructor() {
        this.storageKey = 'heritage_conversation_history';
        this.maxHistoryLength = 100; // 最大保存100条对话
        this.history = this.loadHistory();
    }

    // 添加对话记录
    addEntry(type, message, timestamp = new Date()) {
        const entry = {
            id: this.generateId(),
            type: type, // 'user' 或 'assistant'
            message: message,
            timestamp: timestamp,
            date: timestamp.toLocaleDateString('zh-CN'),
            time: timestamp.toLocaleTimeString('zh-CN')
        };

        this.history.push(entry);

        // 限制历史记录长度
        if (this.history.length > this.maxHistoryLength) {
            this.history = this.history.slice(-this.maxHistoryLength);
        }

        this.saveHistory();
        return entry;
    }

    // 添加消息的别名方法，保持API兼容性
    addMessage(type, message, timestamp = new Date()) {
        return this.addEntry(type, message, timestamp);
    }

    // 获取对话历史
    getHistory(limit = null) {
        if (limit) {
            return this.history.slice(-limit);
        }
        return this.history;
    }

    // 获取最近的对话
    getRecentConversations(count = 10) {
        return this.history.slice(-count);
    }

    // 获取最近的消息（兼容方法名）
    getRecentMessages(count = 10) {
        return this.getRecentConversations(count);
    }

    // 按日期获取对话
    getConversationsByDate(date) {
        return this.history.filter(entry => 
            entry.date === date
        );
    }

    // 搜索对话内容
    searchConversations(keyword) {
        return this.history.filter(entry => 
            entry.message.toLowerCase().includes(keyword.toLowerCase())
        );
    }

    // 获取用户消息
    getUserMessages() {
        return this.history.filter(entry => entry.type === 'user');
    }

    // 获取助手消息
    getAssistantMessages() {
        return this.history.filter(entry => entry.type === 'assistant');
    }

    // 获取对话统计
    getStatistics() {
        const totalMessages = this.history.length;
        const userMessages = this.getUserMessages().length;
        const assistantMessages = this.getAssistantMessages().length;
        const uniqueDates = [...new Set(this.history.map(entry => entry.date))];
        
        return {
            totalMessages,
            userMessages,
            assistantMessages,
            conversationDays: uniqueDates.length,
            averageMessagesPerDay: uniqueDates.length > 0 ? totalMessages / uniqueDates.length : 0
        };
    }

    // 清空历史记录
    clearHistory() {
        this.history = [];
        this.saveHistory();
    }

    // 删除指定对话
    deleteEntry(id) {
        this.history = this.history.filter(entry => entry.id !== id);
        this.saveHistory();
    }

    // 导出对话历史
    exportHistory() {
        return {
            history: this.history,
            statistics: this.getStatistics(),
            exportDate: new Date().toISOString()
        };
    }

    // 导入对话历史
    importHistory(data) {
        if (data.history && Array.isArray(data.history)) {
            this.history = data.history;
            this.saveHistory();
            return true;
        }
        return false;
    }

    // 生成唯一ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // 保存到本地存储
    saveHistory() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.history));
        } catch (error) {
            console.error('保存对话历史失败:', error);
        }
    }

    // 从本地存储加载
    loadHistory() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('加载对话历史失败:', error);
            return [];
        }
    }

    // 获取热门话题
    getPopularTopics() {
        const userMessages = this.getUserMessages();
        const topicCount = {};
        
        userMessages.forEach(entry => {
            const words = entry.message.split(/[\s,，。！？]/);
            words.forEach(word => {
                if (word.length > 1) {
                    topicCount[word] = (topicCount[word] || 0) + 1;
                }
            });
        });

        return Object.entries(topicCount)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 10)
            .map(([topic, count]) => ({ topic, count }));
    }

    // 获取用户兴趣分析
    getUserInterests() {
        const userMessages = this.getUserMessages();
        const interests = {
            '传统美食': 0,
            '传统工艺': 0,
            '传统戏曲': 0,
            '历史文化': 0,
            '制作工艺': 0
        };

        const keywords = {
            '传统美食': ['烤鸭', '麻婆豆腐', '西湖醋鱼', '宫保鸡丁', '佛跳墙', '美食', '菜'],
            '传统工艺': ['景泰蓝', '苏绣', '工艺', '制作', '技艺'],
            '传统戏曲': ['京剧', '昆曲', '戏曲', '脸谱', '唱腔'],
            '历史文化': ['历史', '文化', '传承', '背景', '故事'],
            '制作工艺': ['做法', '制作', '工艺', '技法', '怎么做的']
        };

        userMessages.forEach(entry => {
            const message = entry.message.toLowerCase();
            Object.entries(keywords).forEach(([category, words]) => {
                if (words.some(word => message.includes(word))) {
                    interests[category]++;
                }
            });
        });

        return Object.entries(interests)
            .filter(([, count]) => count > 0)
            .sort(([,a], [,b]) => b - a)
            .map(([interest, count]) => ({ interest, count }));
    }
} 