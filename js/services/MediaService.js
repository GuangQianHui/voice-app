/**
 * 媒体服务类
 * 提供统一的媒体资源管理功能
 */
class MediaService {
    constructor() {
        this.resources = {
            images: [],
            videos: [],
            documents: [],
            audio: []
        };
        this.keywordMappings = new Map();
        this.knowledgeData = {};
        this.initialized = false;
    }

    /**
     * 初始化媒体服务
     */
    async initialize() {
        try {
            console.log('📚 初始化媒体服务...');
            
            // 加载知识库数据
            await this.loadKnowledgeData();
            
            // 初始化资源列表
            await this.initializeResources();
            
            // 建立关键词映射
            this.buildKeywordMappings();
            
            this.initialized = true;
            console.log('✅ 媒体服务初始化完成');
            
        } catch (error) {
            console.error('❌ 媒体服务初始化失败:', error);
            throw error;
        }
    }

    /**
     * 加载知识库数据
     */
    async loadKnowledgeData() {
        const categories = ['traditionalFoods', 'traditionalCrafts', 'traditionalOpera', 'traditionalFestivals', 'traditionalMedicine', 'traditionalArchitecture'];
        
        for (const category of categories) {
            try {
                const response = await fetch(`/api/knowledge/${category}`);
                if (response.ok) {
                    const data = await response.json();
                    this.knowledgeData[category] = data;
                    console.log(`✅ 已加载 ${category} 知识库`);
                }
            } catch (error) {
                console.warn(`⚠️ 无法加载 ${category} 知识库:`, error);
            }
        }
    }

    /**
     * 初始化资源列表
     */
    async initializeResources() {
        // 基于实际文件系统的资源列表
        this.resources.images = [
            'resources/images/2025-08-03T21-04-18_____________.jpeg',
            'resources/images/2025-08-03T21-48-32_______.jpg',
            'resources/images/2025-08-03T21-48-44________________.jpg',
            'resources/images/2025-08-03T21-54-30_______.jpg',
            'resources/images/2025-08-03T20-19-22_____________.jpg',
            'resources/images/2025-08-03T21-22-29_____________.jpg',
            'resources/images/2025-08-03T21-36-28_____________.jpg',
            'resources/images/2025-08-04T00-25-45__________.png',
            'resources/images/2025-08-03T21-03-23_____________.jpg',
            'resources/images/2025-08-03T21-25-43_______.jpg',
            'resources/images/2025-08-03T21-37-02__________.jpg',
            'resources/images/2025-08-05T12-33-16_______.jpg',
            'resources/images/2025-08-05T12-34-10_______.jpg',
            'resources/images/2025-08-05T15-39-22__________.jpg',
            'resources/images/2025-08-05T16-14-43_____________.jpg',
            'resources/images/2025-08-05T16-15-10_______.jpg',
            'resources/images/2025-08-05T16-19-55_____________.jpg',
            'resources/images/2025-08-07T04-43-25_______.jpg',
            'resources/images/2025-08-07T04-43-58__________.jpg',
            'resources/images/2025-08-07T07-43-25_______.jpg'
        ];

        this.resources.videos = [
            'resources/videos/2025-08-03T21-22-29__________.mp4',
            'resources/videos/2025-08-04T01-42-16______________________.mp4',
            'resources/videos/2025-08-04T01-59-29_________________________.mp4',
            'resources/videos/2025-08-05T16-19-56_________________________.mp4',
            'resources/videos/2025-08-05T16-37-37_________________________.mp4',
            'resources/videos/2025-08-05T16-39-01_________________________.mp4',
            'resources/videos/2025-08-05T16-42-27___________________.mp4',
            'resources/videos/2025-08-05T18-46-34_____________.mp4',
            'resources/videos/2025-08-05T18-58-03__________.mp4',
            'resources/videos/2025-08-07T07-47-52___________________.mp4',
            'resources/videos/2025-08-07T08-15-41_______.mp4'
        ];

        this.resources.documents = [
            'resources/documents/2025-08-05T16-20-13____________________________.pdf',
            'resources/documents/2025-08-05T16-22-19____________________________.pdf',
            'resources/documents/2025-08-05T16-28-02____________________________.pdf',
            'resources/documents/2025-08-05T16-34-59____________________________.pdf'
        ];

        this.resources.audio = [];
    }

    /**
     * 建立关键词映射
     */
    buildKeywordMappings() {
        const mappings = [
            {
                keywords: ['美食', '菜谱', '烹饪', '食谱', '传统菜', '川菜', '粤菜', '月饼', '饺子', '粽子'],
                images: this.resources.images.slice(0, 4),
                videos: [this.resources.videos[0]]
            },
            {
                keywords: ['工艺', '手工', '制作', '技艺', '陶瓷', '刺绣', '木雕', '剪纸', '景泰蓝', '漆器'],
                images: this.resources.images.slice(4, 8),
                videos: [this.resources.videos[1], this.resources.videos[7]]
            },
            {
                keywords: ['戏曲', '京剧', '昆曲', '表演', '唱腔', '脸谱', '戏剧', '唱念做打'],
                images: this.resources.images.slice(14, 17),
                videos: [this.resources.videos[3], this.resources.videos[4], this.resources.videos[5]]
            },
            {
                keywords: ['建筑', '古建', '园林', '寺庙', '宫殿', '民居', '亭台楼阁'],
                images: this.resources.images.slice(11, 14),
                videos: [this.resources.videos[9]]
            },
            {
                keywords: ['节日', '春节', '中秋', '端午', '清明', '元宵', '七夕', '重阳', '传统节日', '庆典'],
                images: this.resources.images.slice(8, 11),
                videos: [this.resources.videos[2], this.resources.videos[6]]
            },
            {
                keywords: ['医药', '中药', '药材', '人参', '灵芝', '当归', '枸杞', '中医', '养生', '保健'],
                images: this.resources.images.slice(17, 20),
                videos: [this.resources.videos[8], this.resources.videos[10]]
            }
        ];

        mappings.forEach(mapping => {
            mapping.keywords.forEach(keyword => {
                if (!this.keywordMappings.has(keyword)) {
                    this.keywordMappings.set(keyword, []);
                }
                this.keywordMappings.get(keyword).push(...(mapping.images || []));
                this.keywordMappings.get(keyword).push(...(mapping.videos || []));
                this.keywordMappings.get(keyword).push(...(mapping.documents || []));
            });
        });
    }

    /**
     * 搜索媒体资源
     */
    searchMedia(query, options = {}) {
        const { type, category, maxResults = 3 } = options;
        let results = [];

        // 基于关键词匹配
        for (const [keyword, resources] of this.keywordMappings) {
            if (query.toLowerCase().includes(keyword)) {
                results.push(...resources);
            }
        }

        // 基于类型过滤
        if (type) {
            results = results.filter(resource => {
                if (type === 'image') return /\.(jpg|jpeg|png|webp|gif)$/i.test(resource);
                if (type === 'video') return /\.(mp4|avi|mov|wmv)$/i.test(resource);
                if (type === 'document') return /\.(pdf|doc|docx|txt)$/i.test(resource);
                return true;
            });
        }

        // 去重并限制结果数量
        return [...new Set(results)].slice(0, maxResults);
    }

    /**
     * 获取资源统计
     */
    getResourceStats() {
        return {
            images: this.resources.images.length,
            videos: this.resources.videos.length,
            documents: this.resources.documents.length,
            audio: this.resources.audio.length,
            total: this.resources.images.length + this.resources.videos.length + 
                   this.resources.documents.length + this.resources.audio.length
        };
    }

    /**
     * 验证资源是否存在
     */
    async verifyResource(resourcePath) {
        try {
            const response = await fetch(resourcePath, { method: 'HEAD' });
            return response.ok;
        } catch {
            return false;
        }
    }

    /**
     * 获取资源类型
     */
    getResourceType(resourcePath) {
        const ext = resourcePath.split('.').pop().toLowerCase();
        if (['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) return 'image';
        if (['mp4', 'avi', 'mov', 'wmv'].includes(ext)) return 'video';
        if (['pdf', 'doc', 'docx', 'txt'].includes(ext)) return 'document';
        if (['mp3', 'wav', 'ogg'].includes(ext)) return 'audio';
        return 'unknown';
    }

    /**
     * 查找相关媒体资源
     */
    async findRelevantMedia(text, options = {}) {
        const {
            mediaTypes = ['image', 'video', 'document'],
            maxResults = 3,
            minRelevanceScore = 0.3
        } = options;

        try {
            // 使用搜索媒体方法
            const results = this.searchMedia(text, {
                maxResults: maxResults * 2, // 获取更多结果以便过滤
                type: mediaTypes.length === 1 ? mediaTypes[0] : null
            });

            // 计算相关性评分
            const scoredResults = results.map(resource => {
                const score = this.calculateRelevanceScore(text, resource);
                return { resource, score, type: this.getResourceType(resource) };
            });

            // 按类型过滤和排序
            const filteredResults = scoredResults
                .filter(item => mediaTypes.includes(item.type) && item.score >= minRelevanceScore)
                .sort((a, b) => b.score - a.score)
                .slice(0, maxResults);

            return filteredResults.map(item => ({
                url: item.resource,
                type: item.type,
                score: item.score,
                title: this.generateResourceTitle(item.resource),
                description: this.generateResourceDescription(item.resource, text)
            }));

        } catch (error) {
            console.error('❌ 查找相关媒体失败:', error);
            return [];
        }
    }

    /**
     * 计算资源相关性评分
     */
    calculateRelevanceScore(text, resource) {
        let score = 0;
        const lowerText = text.toLowerCase();
        const lowerResource = resource.toLowerCase();

        // 基于关键词匹配评分
        for (const [keyword, resources] of this.keywordMappings) {
            if (lowerText.includes(keyword) && resources.includes(resource)) {
                score += 10;
            }
        }

        // 基于文件类型匹配评分
        const resourceType = this.getResourceType(resource);
        if (lowerText.includes('图片') || lowerText.includes('照片')) {
            if (resourceType === 'image') score += 5;
        }
        if (lowerText.includes('视频') || lowerText.includes('录像')) {
            if (resourceType === 'video') score += 5;
        }
        if (lowerText.includes('文档') || lowerText.includes('资料')) {
            if (resourceType === 'document') score += 5;
        }

        // 基于路径匹配评分
        if (lowerResource.includes('traditional') || lowerResource.includes('culture')) {
            score += 3;
        }

        return Math.min(score, 20); // 最大评分20
    }

    /**
     * 生成资源标题
     */
    generateResourceTitle(resource) {
        const fileName = resource.split('/').pop().split('.')[0];
        const type = this.getResourceType(resource);
        
        const typeNames = {
            image: '图片',
            video: '视频',
            document: '文档',
            audio: '音频'
        };

        return `${typeNames[type] || '资源'}: ${fileName}`;
    }

    /**
     * 生成资源描述
     */
    generateResourceDescription(resource, context) {
        const type = this.getResourceType(resource);
        
        const descriptions = {
            image: '相关传统文化图片',
            video: '相关传统文化视频',
            document: '相关传统文化资料',
            audio: '相关传统文化音频'
        };

        return descriptions[type] || '相关资源';
    }
}

// 导出到全局
if (typeof window !== 'undefined') {
    window.MediaService = MediaService;
}
