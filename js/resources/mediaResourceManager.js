// 媒体资源管理器
export class MediaResourceManager {
    constructor() {
        this.mediaMapping = {};
        this.initialized = false;
    }

    // 初始化资源映射
    async init() {
        if (this.initialized) {
            return;
        }

        try {
            // 构建媒体文件映射
            this.buildMediaMapping();
            this.initialized = true;
            console.log('媒体资源管理器初始化完成');
        } catch (error) {
            console.error('媒体资源管理器初始化失败:', error);
        }
    }

    // 构建媒体文件映射
    buildMediaMapping() {
        // 基于实际文件构建映射
        this.mediaMapping = {
            // 图片映射 - 基于实际文件名和内容推测
            '非遗': 'resources/images/2025-08-03T21-48-59__________.jpg',
            '文化': 'resources/images/2025-08-03T21-48-44________________.jpg',
            '传统': 'resources/images/2025-08-03T21-48-32_______.jpg',
            '工艺': 'resources/images/2025-08-03T21-37-19__________.jpg',
            '美食': 'resources/images/2025-08-03T21-37-02__________.jpg',
            '建筑': 'resources/images/2025-08-03T21-36-28_____________.jpg',
            '艺术': 'resources/images/2025-08-03T21-32-46__________.png',
            '风景': 'resources/images/2025-08-03T21-25-43_______.jpg',
            '历史': 'resources/images/2025-08-03T21-22-29_____________.jpg',
            '文物': 'resources/images/2025-08-03T21-04-18_____________.jpeg',
            '古迹': 'resources/images/2025-08-03T21-03-23_____________.jpg',
            '图片': 'resources/images/2025-08-03T21-48-59__________.jpg',
            '照片': 'resources/images/2025-08-03T21-48-44________________.jpg',
            '展示': 'resources/images/2025-08-03T21-48-32_______.jpg',
            '介绍': 'resources/images/2025-08-03T21-37-19__________.jpg',
            
            // 视频映射
            '视频': 'resources/videos/2025-08-03T21-22-29__________.mp4',
            '制作': 'resources/videos/2025-08-03T21-22-29__________.mp4',
            '演示': 'resources/videos/2025-08-03T21-22-29__________.mp4',
            '展示': 'resources/videos/2025-08-03T21-22-29__________.mp4',
            '影片': 'resources/videos/2025-08-03T21-22-29__________.mp4',
            '播放': 'resources/videos/2025-08-03T21-22-29__________.mp4',
            '观看': 'resources/videos/2025-08-03T21-22-29__________.mp4',
            '学习': 'resources/videos/2025-08-03T21-22-29__________.mp4',
            '教程': 'resources/videos/2025-08-03T21-22-29__________.mp4',
            '介绍': 'resources/videos/2025-08-03T21-22-29__________.mp4'
        };

        console.log('媒体映射构建完成，包含', Object.keys(this.mediaMapping).length, '个关键字');
    }

    // 根据用户消息查找匹配的媒体文件
    findMatchingMedia(userMessage) {
        if (!this.initialized) {
            console.warn('媒体资源管理器未初始化');
            return null;
        }

        try {
            const matchedKeywords = [];
            
            // 检查用户消息中的关键字
            for (const [keyword, filePath] of Object.entries(this.mediaMapping)) {
                if (userMessage.includes(keyword)) {
                    matchedKeywords.push({ keyword, filePath });
                }
            }

            // 如果找到匹配的关键字，选择最相关的一个
            if (matchedKeywords.length > 0) {
                // 按关键字长度排序，优先选择更长的关键字（更具体）
                matchedKeywords.sort((a, b) => b.keyword.length - a.keyword.length);
                const bestMatch = matchedKeywords[0];
                
                return this.createMediaInfo(bestMatch.keyword, bestMatch.filePath);
            }

            return null;
        } catch (error) {
            console.error('查找匹配媒体文件失败:', error);
            return null;
        }
    }

    // 创建媒体信息对象
    createMediaInfo(keyword, filePath) {
        const isVideo = this.isVideoFile(filePath);
        const isImage = this.isImageFile(filePath);
        
        if (isVideo) {
            return {
                type: 'video',
                title: `关于${keyword}的视频`,
                description: `找到的${keyword}相关视频内容，来自本地资源库`,
                video: filePath,
                keywords: [keyword],
                source: 'local'
            };
        } else if (isImage) {
            return {
                type: 'image',
                title: `关于${keyword}的图片`,
                description: `找到的${keyword}相关图片内容，来自本地资源库`,
                image: filePath,
                keywords: [keyword],
                source: 'local'
            };
        }
        
        return null;
    }

    // 判断是否为视频文件
    isVideoFile(filePath) {
        const videoExtensions = ['.mp4', '.avi', '.mov', '.wmv', '.flv', '.mkv', '.webm'];
        return videoExtensions.some(ext => filePath.toLowerCase().includes(ext));
    }

    // 判断是否为图片文件
    isImageFile(filePath) {
        const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'];
        return imageExtensions.some(ext => filePath.toLowerCase().includes(ext));
    }

    // 获取所有可用的关键字
    getAvailableKeywords() {
        return Object.keys(this.mediaMapping);
    }

    // 获取媒体文件统计信息
    getMediaStats() {
        const stats = {
            totalKeywords: Object.keys(this.mediaMapping).length,
            videoFiles: 0,
            imageFiles: 0,
            keywords: Object.keys(this.mediaMapping)
        };

        for (const filePath of Object.values(this.mediaMapping)) {
            if (this.isVideoFile(filePath)) {
                stats.videoFiles++;
            } else if (this.isImageFile(filePath)) {
                stats.imageFiles++;
            }
        }

        return stats;
    }

    // 添加新的媒体映射
    addMediaMapping(keyword, filePath) {
        this.mediaMapping[keyword] = filePath;
        console.log(`添加媒体映射: ${keyword} -> ${filePath}`);
    }

    // 移除媒体映射
    removeMediaMapping(keyword) {
        if (this.mediaMapping[keyword]) {
            delete this.mediaMapping[keyword];
            console.log(`移除媒体映射: ${keyword}`);
        }
    }

    // 清空所有映射
    clearMediaMapping() {
        this.mediaMapping = {};
        console.log('清空所有媒体映射');
    }
} 