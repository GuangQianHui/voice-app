import { HERITAGE_KNOWLEDGE } from '../data/heritageKnowledge.js';
import { Utils } from '../utils/index.js';

// 智能推荐系统
export class RecommendationSystem {
    constructor() {
        this.userPreferences = {
            interests: [],
            recentSearches: [],
            favoriteCategories: [],
            interactionHistory: []
        };
        this.recommendationCache = new Map();
        this.lastUpdate = Date.now();
    }

    // 更新用户偏好
    updateUserPreferences(interaction) {
        const { type, content, category, timestamp } = interaction;
        
        // 记录交互历史
        this.userPreferences.interactionHistory.push({
            type,
            content,
            category,
            timestamp
        });

        // 更新兴趣偏好
        if (type === 'search' || type === 'view') {
            if (!this.userPreferences.interests.includes(content)) {
                this.userPreferences.interests.push(content);
            }
        }

        // 更新最近搜索
        if (type === 'search') {
            this.userPreferences.recentSearches.unshift(content);
            // 保持最近10次搜索
            this.userPreferences.recentSearches = this.userPreferences.recentSearches.slice(0, 10);
        }

        // 更新收藏分类
        if (type === 'favorite') {
            if (!this.userPreferences.favoriteCategories.includes(category)) {
                this.userPreferences.favoriteCategories.push(category);
            }
        }

        // 清除缓存
        this.recommendationCache.clear();
    }

    // 获取个性化推荐
    getPersonalizedRecommendations(query = '', limit = 5) {
        const cacheKey = `personalized_${query}_${limit}`;
        if (this.recommendationCache.has(cacheKey)) {
            return this.recommendationCache.get(cacheKey);
        }

        let recommendations = [];

        // 基于用户兴趣推荐
        if (this.userPreferences.interests.length > 0) {
            const interestBased = this.getRecommendationsByInterests(limit);
            recommendations = recommendations.concat(interestBased);
        }

        // 基于最近搜索推荐
        if (this.userPreferences.recentSearches.length > 0) {
            const searchBased = this.getRecommendationsByRecentSearches(limit);
            recommendations = recommendations.concat(searchBased);
        }

        // 基于收藏分类推荐
        if (this.userPreferences.favoriteCategories.length > 0) {
            const categoryBased = this.getRecommendationsByCategories(limit);
            recommendations = recommendations.concat(categoryBased);
        }

        // 去重并排序
        recommendations = this.deduplicateAndSort(recommendations);

        // 缓存结果
        this.recommendationCache.set(cacheKey, recommendations.slice(0, limit));
        
        return recommendations.slice(0, limit);
    }

    // 基于兴趣推荐
    getRecommendationsByInterests(limit = 5) {
        const recommendations = [];
        
        for (const interest of this.userPreferences.interests) {
            const related = this.findRelatedItems(interest);
            recommendations.push(...related);
        }

        return recommendations.slice(0, limit);
    }

    // 基于最近搜索推荐
    getRecommendationsByRecentSearches(limit = 5) {
        const recommendations = [];
        
        for (const search of this.userPreferences.recentSearches.slice(0, 3)) {
            const related = this.findRelatedItems(search);
            recommendations.push(...related);
        }

        return recommendations.slice(0, limit);
    }

    // 基于分类推荐
    getRecommendationsByCategories(limit = 5) {
        const recommendations = [];
        
        for (const category of this.userPreferences.favoriteCategories) {
            const categoryItems = this.getItemsByCategory(category);
            recommendations.push(...categoryItems);
        }

        return recommendations.slice(0, limit);
    }

    // 查找相关项目
    findRelatedItems(query) {
        const related = [];
        const queryLower = query.toLowerCase();

        // 搜索所有知识库
        for (const [category, items] of Object.entries(HERITAGE_KNOWLEDGE)) {
            for (const [name, item] of Object.entries(items)) {
                // 检查关键词匹配
                const keywords = item.keywords || [];
                const hasKeywordMatch = keywords.some(keyword => 
                    keyword.toLowerCase().includes(queryLower) ||
                    queryLower.includes(keyword.toLowerCase())
                );

                // 检查名称匹配
                const nameMatch = name.toLowerCase().includes(queryLower) ||
                                queryLower.includes(name.toLowerCase());

                // 检查描述匹配
                const descriptionMatch = item.features && 
                    item.features.toLowerCase().includes(queryLower);

                if (hasKeywordMatch || nameMatch || descriptionMatch) {
                    related.push({
                        ...item,
                        category,
                        name,
                        relevance: this.calculateRelevance(query, item)
                    });
                }
            }
        }

        return related.sort((a, b) => b.relevance - a.relevance);
    }

    // 计算相关性分数
    calculateRelevance(query, item) {
        let score = 0;
        const queryLower = query.toLowerCase();
        const nameLower = item.name.toLowerCase();

        // 名称完全匹配
        if (nameLower === queryLower) {
            score += 100;
        }
        // 名称包含匹配
        else if (nameLower.includes(queryLower) || queryLower.includes(nameLower)) {
            score += 80;
        }

        // 关键词匹配
        const keywords = item.keywords || [];
        for (const keyword of keywords) {
            if (keyword.toLowerCase().includes(queryLower) || 
                queryLower.includes(keyword.toLowerCase())) {
                score += 60;
            }
        }

        // 描述匹配
        if (item.features && item.features.toLowerCase().includes(queryLower)) {
            score += 40;
        }

        // 历史匹配
        if (item.history && item.history.toLowerCase().includes(queryLower)) {
            score += 30;
        }

        return score;
    }

    // 按分类获取项目
    getItemsByCategory(category) {
        const items = HERITAGE_KNOWLEDGE[category] || {};
        return Object.entries(items).map(([name, item]) => ({
            ...item,
            category,
            name
        }));
    }

    // 去重并排序
    deduplicateAndSort(recommendations) {
        const seen = new Set();
        const unique = [];

        for (const rec of recommendations) {
            const key = `${rec.category}_${rec.name}`;
            if (!seen.has(key)) {
                seen.add(key);
                unique.push(rec);
            }
        }

        return unique.sort((a, b) => b.relevance - a.relevance);
    }

    // 获取热门推荐
    getPopularRecommendations(limit = 5) {
        const popular = [
            { name: '北京烤鸭', category: 'traditionalFoods', reason: '经典名菜' },
            { name: '麻婆豆腐', category: 'traditionalFoods', reason: '川菜代表' },
            { name: '景泰蓝', category: 'traditionalCrafts', reason: '传统工艺' },
            { name: '苏绣', category: 'traditionalCrafts', reason: '四大名绣' },
            { name: '京剧', category: 'traditionalOpera', reason: '国粹艺术' },
            { name: '昆曲', category: 'traditionalOpera', reason: '百戏之祖' }
        ];

        return popular.slice(0, limit).map(item => {
            const heritage = HERITAGE_KNOWLEDGE[item.category][item.name];
            return {
                ...heritage,
                category: item.category,
                name: item.name,
                reason: item.reason
            };
        });
    }

    // 获取新发现推荐
    getDiscoveryRecommendations(limit = 5) {
        const discovery = [
            { name: '叫花鸡', category: 'traditionalFoods', reason: '独特烹饪方法' },
            { name: '龙井虾仁', category: 'traditionalFoods', reason: '茶香入菜' },
            { name: '蜀绣', category: 'traditionalCrafts', reason: '针法独特' },
            { name: '云锦', category: 'traditionalCrafts', reason: '织造工艺' },
            { name: '越剧', category: 'traditionalOpera', reason: '江南韵味' },
            { name: '川剧', category: 'traditionalOpera', reason: '变脸绝技' }
        ];

        return discovery.slice(0, limit).map(item => {
            const heritage = HERITAGE_KNOWLEDGE[item.category][item.name];
            return {
                ...heritage,
                category: item.category,
                name: item.name,
                reason: item.reason
            };
        });
    }

    // 获取季节性推荐
    getSeasonalRecommendations(season = 'current', limit = 5) {
        const seasonalMap = {
            'spring': [
                { name: '阳春面', category: 'traditionalFoods', reason: '春季应季' },
                { name: '龙井虾仁', category: 'traditionalFoods', reason: '明前茶香' }
            ],
            'summer': [
                { name: '凉皮', category: 'traditionalFoods', reason: '夏季清爽' },
                { name: '过桥米线', category: 'traditionalFoods', reason: '营养丰富' }
            ],
            'autumn': [
                { name: '东坡肉', category: 'traditionalFoods', reason: '秋季滋补' },
                { name: '佛跳墙', category: 'traditionalFoods', reason: '秋季进补' }
            ],
            'winter': [
                { name: '胡辣汤', category: 'traditionalFoods', reason: '冬季暖身' },
                { name: '北京烤鸭', category: 'traditionalFoods', reason: '冬季滋补' }
            ]
        };

        const currentSeason = this.getCurrentSeason();
        const seasonal = seasonalMap[currentSeason] || seasonalMap.spring;

        return seasonal.slice(0, limit).map(item => {
            const heritage = HERITAGE_KNOWLEDGE[item.category][item.name];
            return {
                ...heritage,
                category: item.category,
                name: item.name,
                reason: item.reason
            };
        });
    }

    // 获取当前季节
    getCurrentSeason() {
        const month = new Date().getMonth();
        if (month >= 2 && month <= 4) return 'spring';
        if (month >= 5 && month <= 7) return 'summer';
        if (month >= 8 && month <= 10) return 'autumn';
        return 'winter';
    }

    // 获取推荐理由
    getRecommendationReason(recommendation, userQuery = '') {
        if (recommendation.reason) {
            return recommendation.reason;
        }

        if (userQuery) {
            return `与"${userQuery}"相关`;
        }

        if (this.userPreferences.interests.includes(recommendation.name)) {
            return '根据您的兴趣推荐';
        }

        return '为您精心推荐';
    }

    // 清理过期缓存
    cleanupCache() {
        const now = Date.now();
        const maxAge = 30 * 60 * 1000; // 30分钟

        for (const [key, value] of this.recommendationCache.entries()) {
            if (now - this.lastUpdate > maxAge) {
                this.recommendationCache.delete(key);
            }
        }
    }

    // 获取用户偏好统计
    getUserPreferencesStats() {
        return {
            totalInteractions: this.userPreferences.interactionHistory.length,
            uniqueInterests: this.userPreferences.interests.length,
            recentSearches: this.userPreferences.recentSearches.length,
            favoriteCategories: this.userPreferences.favoriteCategories.length,
            lastUpdate: this.lastUpdate
        };
    }
} 