// 媒体资源生成修复脚本
// 修复图片和视频资源生成不正确的问题

console.log('🎨 加载媒体资源生成修复脚本...');

// 媒体资源管理器
window.mediaResourceManager = {
    // 知识库资源映射
    knowledgeMediaMapping: {
        traditionalFoods: {
            images: [],
            videos: []
        },
        traditionalCrafts: {
            images: [],
            videos: []
        },
        traditionalOpera: {
            images: [],
            videos: []
        }
    },
    
    // 初始化
    init() {
        console.log('🔧 初始化媒体资源管理器...');
        this.loadKnowledgeMediaMapping();
        this.overrideMediaManager();
        console.log('✅ 媒体资源管理器初始化完成');
    },
    
    // 加载知识库媒体映射
    async loadKnowledgeMediaMapping() {
        try {
            console.log('📚 加载知识库媒体映射...');
            
            // 检查各个知识库是否有媒体记录
            const categories = ['traditionalFoods', 'traditionalCrafts', 'traditionalOpera'];
            
            for (const category of categories) {
                try {
                    const response = await fetch(`resources/knowledge/${category}/data.json`);
                    if (response.ok) {
                        const data = await response.json();
                        const mediaRecords = this.extractMediaRecords(data.resources);
                        this.knowledgeMediaMapping[category] = mediaRecords;
                        console.log(`✅ ${category}: 找到 ${mediaRecords.images.length} 个图片, ${mediaRecords.videos.length} 个视频`);
                    }
                } catch (error) {
                    console.warn(`⚠️ 无法加载 ${category} 知识库:`, error);
                }
            }
            
            console.log('📊 媒体映射统计:', this.knowledgeMediaMapping);
            
        } catch (error) {
            console.error('❌ 加载媒体映射失败:', error);
        }
    },
    
    // 从知识库资源中提取媒体记录
    extractMediaRecords(resources) {
        const records = {
            images: [],
            videos: []
        };
        
        for (const [id, resource] of Object.entries(resources)) {
            if (resource.media) {
                // 提取图片
                const images = resource.media.filter(media => 
                    media.type === 'image' || 
                    media.url.match(/\.(jpg|jpeg|png|gif|webp|bmp)$/i)
                ).map(media => ({
                    ...media,
                    resourceId: id,
                    resourceTitle: resource.title,
                    keywords: resource.keywords || [],
                    tags: resource.tags || []
                }));
                
                // 提取视频
                const videos = resource.media.filter(media => 
                    media.type === 'video' || 
                    media.url.match(/\.(mp4|avi|mov|wmv|flv|webm)$/i)
                ).map(media => ({
                    ...media,
                    resourceId: id,
                    resourceTitle: resource.title,
                    keywords: resource.keywords || [],
                    tags: resource.tags || []
                }));
                
                records.images.push(...images);
                records.videos.push(...videos);
            }
        }
        
        return records;
    },
    
    // 重写媒体管理器
    overrideMediaManager() {
        // 查找媒体管理器
        const findMediaManager = () => {
            if (window.dialoguePageManager && window.dialoguePageManager.mediaManager) {
                return window.dialoguePageManager.mediaManager;
            }
            return null;
        };
        
        // 等待媒体管理器初始化
        const waitForMediaManager = () => {
            const manager = findMediaManager();
            if (manager) {
                this.overrideMediaManagerMethods(manager);
            } else {
                setTimeout(waitForMediaManager, 100);
            }
        };
        
        waitForMediaManager();
    },
    
    // 重写媒体管理器方法
    overrideMediaManagerMethods(manager) {
        // 保存原始方法
        const originalDetectMediaRequests = manager.detectMediaRequests;
        const originalSetupKeywordMappings = manager.setupKeywordMappings;
        const originalGenerateMedia = manager.generateMedia;
        
        // 重写媒体需求检测
        manager.detectMediaRequests = function(text) {
            const mediaRequests = originalDetectMediaRequests.call(this, text);
            
            // 过滤掉没有知识库记录的媒体请求
            const filteredRequests = mediaRequests.map(request => {
                if (request.type === 'image' || request.type === 'video') {
                    // 检查是否有对应的知识库记录
                    const hasKnowledgeRecord = this.checkMediaKnowledgeRecord(request);
                    if (!hasKnowledgeRecord) {
                        console.log(`⚠️ 检测到${request.type}请求，但知识库中没有对应记录，跳过`);
                        return null;
                    }
                }
                return request;
            }).filter(request => request !== null);
            
            return filteredRequests;
        };
        
        // 重写关键词映射设置
        manager.setupKeywordMappings = function() {
            // 调用原始方法
            originalSetupKeywordMappings.call(this);
            
            // 清理媒体映射，只保留有知识库记录的
            this.cleanupMediaMappings();
        };
        
        // 重写媒体生成方法
        manager.generateMedia = async function(text, options = {}) {
            console.log('🎨 生成媒体资源:', text);
            
            try {
                // 分析文本内容
                const mediaRequests = this.detectMediaRequests(text);
                
                if (mediaRequests.length === 0) {
                    console.log('📝 文本中未发现媒体需求');
                    return null;
                }
                
                // 按类型处理媒体请求
                const mediaResults = await Promise.all(mediaRequests.map(async request => {
                    // 从知识库中查找相关媒体
                    const relevantMedia = await this.findRelevantMedia(request, text);
                    
                    if (relevantMedia.length === 0) {
                        console.log(`❌ 未找到相关的${request.type}资源`);
                        return null;
                    }
                    
                    // 按相关性排序
                    const sortedMedia = this.sortByRelevance(relevantMedia);
                    
                    // 只返回相关性最高的媒体（避免混淆）
                    const bestMedia = sortedMedia.filter(media => media.relevanceScore > 0.5);
                    
                    if (bestMedia.length === 0) {
                        console.log(`⚠️ 没有找到相关性足够高的${request.type}资源`);
                        return null;
                    }
                    
                    // 限制数量，优先返回最相关的
                    const topMedia = bestMedia.slice(0, 2);
                    
                    console.log(`✅ 找到 ${topMedia.length} 个相关${request.type}资源:`);
                    topMedia.forEach(media => {
                        console.log(`   - ${media.resourceTitle} (相关性: ${(media.relevanceScore * 100).toFixed(1)}%)`);
                    });
                    
                    return {
                        type: request.type,
                        resources: topMedia,
                        confidence: this.calculateConfidence(topMedia, text)
                    };
                }));
                
                // 过滤掉空结果
                const validResults = mediaResults.filter(result => result !== null);
                
                if (validResults.length === 0) {
                    console.log('❌ 未能生成任何媒体资源');
                    return null;
                }
                
                return validResults;
                
            } catch (error) {
                console.error('❌ 媒体生成失败:', error);
                return null;
            }
        };
        
        // 添加媒体映射清理方法
        manager.cleanupMediaMappings = function() {
            console.log('🧹 清理媒体映射...');
            
            // 遍历所有映射，移除没有知识库记录的媒体
            for (const [keyword, resources] of this.keywordMappings) {
                const filteredResources = resources.filter(resource => {
                    const isImage = resource.match(/\.(jpg|jpeg|png|gif|webp|bmp)$/i);
                    const isVideo = resource.match(/\.(mp4|avi|mov|wmv|flv|webm)$/i);
                    
                    if (isImage || isVideo) {
                        // 检查是否有知识库记录
                        return this.checkMediaKnowledgeRecord({
                            type: isImage ? 'image' : 'video',
                            resources: [resource]
                        });
                    }
                    return true;
                });
                
                if (filteredResources.length !== resources.length) {
                    console.log(`📊 清理关键词 "${keyword}" 的媒体映射: ${resources.length} -> ${filteredResources.length}`);
                    this.keywordMappings.set(keyword, filteredResources);
                }
            }
        };
        
        // 添加媒体知识库记录检查方法
        manager.checkMediaKnowledgeRecord = function(request) {
            const { type, resources } = request;
            
            // 检查每个资源是否有知识库记录
            for (const resource of resources) {
                const hasRecord = this.findMediaKnowledgeRecord(type, resource);
                if (hasRecord) {
                    return true;
                }
            }
            
            return false;
        };
        
        // 添加媒体知识库记录查找方法
        manager.findMediaKnowledgeRecord = function(type, resource) {
            const mediaType = type === 'image' ? 'images' : 'videos';
            
            // 在知识库中查找对应的媒体记录
            for (const [category, records] of Object.entries(window.mediaResourceManager.knowledgeMediaMapping)) {
                const mediaRecords = records[mediaType];
                for (const record of mediaRecords) {
                    if (record.url === resource || record.url.includes(resource.split('/').pop())) {
                        console.log(`✅ 找到${type}知识库记录: ${record.resourceTitle}`);
                        return record;
                    }
                }
            }
            
            return null;
        };
        
        // 添加相关媒体查找方法
        manager.findRelevantMedia = async function(request, text) {
            const { type } = request;
            const mediaType = type === 'image' ? 'images' : 'videos';
            const relevantMedia = [];
            
            // 从所有知识库中查找相关媒体
            for (const [category, records] of Object.entries(window.mediaResourceManager.knowledgeMediaMapping)) {
                const mediaRecords = records[mediaType];
                
                for (const media of mediaRecords) {
                    // 计算相关性分数
                    const relevanceScore = this.calculateRelevance(media, text);
                    
                    if (relevanceScore > 0.3) { // 相关性阈值
                        relevantMedia.push({
                            ...media,
                            relevanceScore,
                            category
                        });
                    }
                }
            }
            
            return relevantMedia;
        };
        
        // 添加相关性计算方法
        manager.calculateRelevance = function(media, text) {
            const textWords = text.toLowerCase().split(/\s+/);
            const mediaWords = [
                ...media.keywords.map(k => k.toLowerCase()),
                ...media.tags.map(t => t.toLowerCase()),
                media.resourceTitle.toLowerCase()
            ];
            
            // 精确匹配检查
            const exactMatches = textWords.filter(word => 
                mediaWords.some(mw => mw === word || mw.includes(word) || word.includes(mw))
            );
            
            // 如果文本中包含具体的菜名，必须精确匹配
            const specificDishes = ['北京烤鸭', '东坡肉', '糖醋里脊', '宫保鸡丁', '麻婆豆腐'];
            const requestedDish = specificDishes.find(dish => 
                text.toLowerCase().includes(dish.toLowerCase())
            );
            
            if (requestedDish) {
                // 如果请求了具体菜名，必须精确匹配
                if (media.resourceTitle.toLowerCase() === requestedDish.toLowerCase()) {
                    return 1.0; // 完全匹配
                } else {
                    return 0.0; // 不匹配
                }
            }
            
            // 一般匹配逻辑
            const matchScore = exactMatches.length / textWords.length;
            
            // 提高精确匹配的权重
            const exactMatchBonus = exactMatches.length > 0 ? 0.3 : 0;
            
            return Math.min(matchScore + exactMatchBonus, 1.0);
        };
        
        // 添加相关性排序方法
        manager.sortByRelevance = function(mediaList) {
            return [...mediaList].sort((a, b) => b.relevanceScore - a.relevanceScore);
        };
        
        // 添加置信度计算方法
        manager.calculateConfidence = function(mediaList, text) {
            if (mediaList.length === 0) return 0;
            
            const avgRelevance = mediaList.reduce((sum, m) => sum + m.relevanceScore, 0) / mediaList.length;
            const coverage = Math.min(mediaList.length / 3, 1); // 最多3个资源
            
            return (avgRelevance * 0.7 + coverage * 0.3);
        };
        
        console.log('✅ 媒体管理器方法已重写');
    },
    
    // 获取有效的媒体资源
    getValidMediaResources(category, type) {
        const mapping = this.knowledgeMediaMapping[category];
        return mapping ? mapping[type] || [] : [];
    },
    
    // 检查媒体是否有知识库记录
    hasKnowledgeRecord(mediaPath, type) {
        const mediaType = type === 'image' ? 'images' : 'videos';
        
        for (const records of Object.values(this.knowledgeMediaMapping)) {
            for (const media of records[mediaType]) {
                if (media.url === mediaPath || media.url.includes(mediaPath.split('/').pop())) {
                    return true;
                }
            }
        }
        
        return false;
    },
    
    // 获取媒体统计信息
    getMediaStatistics() {
        const stats = {
            images: {
                total: 0,
                byCategory: {}
            },
            videos: {
                total: 0,
                byCategory: {}
            }
        };
        
        // 统计各分类的媒体数量
        for (const [category, records] of Object.entries(this.knowledgeMediaMapping)) {
            const imageCount = records.images.length;
            const videoCount = records.videos.length;
            
            stats.images.total += imageCount;
            stats.videos.total += videoCount;
            
            stats.images.byCategory[category] = imageCount;
            stats.videos.byCategory[category] = videoCount;
        }
        
        return stats;
    },
    
    // 显示媒体映射状态
    showMediaMappingStatus() {
        const stats = this.getMediaStatistics();
        console.log('📊 媒体映射状态:', stats);
        
        // 创建状态显示元素
        let statusElement = document.getElementById('media-mapping-status');
        if (!statusElement) {
            statusElement = document.createElement('div');
            statusElement.id = 'media-mapping-status';
            statusElement.style.cssText = `
                position: fixed;
                top: 200px;
                right: 20px;
                background: rgba(0, 0, 0, 0.8);
                color: white;
                padding: 10px;
                border-radius: 5px;
                font-size: 12px;
                z-index: 1000;
                font-family: monospace;
            `;
            document.body.appendChild(statusElement);
        }
        
        statusElement.innerHTML = `
            <div>🎨 媒体映射状态</div>
            <div>图片总数: ${stats.images.total}</div>
            <div>视频总数: ${stats.videos.total}</div>
            <div>分类统计:</div>
            ${Object.entries(stats.images.byCategory).map(([cat, count]) => 
                `<div>  ${cat} 图片: ${count}</div>`
            ).join('')}
            ${Object.entries(stats.videos.byCategory).map(([cat, count]) => 
                `<div>  ${cat} 视频: ${count}</div>`
            ).join('')}
        `;
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    // 延迟初始化，确保其他组件已加载
    setTimeout(() => {
        window.mediaResourceManager.init();
    }, 1500);
});

// 导出到全局
window.showMediaMappingStatus = () => {
    if (window.mediaResourceManager) {
        window.mediaResourceManager.showMediaMappingStatus();
    }
};

console.log('✅ 媒体资源生成修复脚本加载完成');
