/**
 * 智能媒体展示组件
 * 替代原有的硬编码媒体展示，提供智能的关键词匹配
 */
class SmartMediaDisplay {
    constructor(mediaService) {
        this.mediaService = mediaService;
        this.displayQueue = [];
        this.currentDisplays = new Map();
        this.maxDisplays = 3;
    }

    /**
     * 为对话生成智能媒体展示
     * @param {string} userMessage - 用户消息
     * @param {string} aiReply - AI回复
     * @param {Object} options - 展示选项
     * @returns {Array} 媒体展示组件
     */
    async generateSmartDisplay(userMessage, aiReply, options = {}) {
        const {
            autoShow = true,
            maxResults = 3,
            preferredTypes = ['image', 'video'],
            minRelevanceScore = 0.4
        } = options;

        try {
            console.log('🎨 开始生成智能媒体展示...');
            
            // 分析文本内容
            const combinedText = `${userMessage} ${aiReply}`;
            const mediaRequests = this.analyzeMediaRequests(combinedText);
            
            if (mediaRequests.length === 0) {
                console.log('📝 文本中未发现媒体需求');
                return [];
            }

            console.log('🔍 检测到媒体需求:', mediaRequests);

            // 智能匹配媒体
            const relevantMedia = await this.mediaService.findRelevantMedia(combinedText, {
                mediaTypes: preferredTypes,
                maxResults,
                minRelevanceScore
            });

            if (relevantMedia.length === 0) {
                console.log('❌ 未找到相关媒体资源');
                return [];
            }

            console.log('✅ 找到相关媒体:', relevantMedia.length, '个');

            // 创建媒体展示
            const mediaDisplays = this.createMediaDisplays(relevantMedia, mediaRequests);

            if (autoShow) {
                await this.showMediaDisplays(mediaDisplays);
            }

            return mediaDisplays;

        } catch (error) {
            console.error('❌ 智能媒体展示生成失败:', error);
            return [];
        }
    }

    /**
     * 分析文本中的媒体需求
     */
    analyzeMediaRequests(text) {
        const requests = [];
        const lowerText = text.toLowerCase();

        // 检测各种媒体需求信号
        const mediaIndicators = {
            image: {
                keywords: ['图片', '照片', '图像', '展示', '看看', '显示', '画面', '样子', '外观', '形象'],
                phrases: ['让我看看', '展示一下', '什么样子', '长什么样']
            },
            video: {
                keywords: ['视频', '录像', '动画', '演示', '教程', '表演', '过程', '制作过程'],
                phrases: ['怎么做', '如何制作', '制作过程', '演示一下']
            },
            document: {
                keywords: ['资料', '文档', '说明', '介绍', '详细', '信息', '背景', '历史'],
                phrases: ['详细介绍', '更多信息', '相关资料']
            }
        };

        // AI内容提示词
        const aiContentPhrases = [
            '让我为您展示', '我来显示', '为您呈现', '请看', '如图所示',
            '相关图片', '相关视频', '相关资料', '参考资料', '例如',
            '下面是', '以下是', '这里有', '您可以看到', '如下图'
        ];

        // 检测AI内容需求
        const hasAIContentRequest = aiContentPhrases.some(phrase => lowerText.includes(phrase));

        // 检测具体媒体类型需求
        for (const [type, indicators] of Object.entries(mediaIndicators)) {
            const hasKeyword = indicators.keywords.some(keyword => lowerText.includes(keyword));
            const hasPhrase = indicators.phrases.some(phrase => lowerText.includes(phrase));
            
            if (hasKeyword || hasPhrase || hasAIContentRequest) {
                requests.push({
                    type,
                    confidence: this.calculateRequestConfidence(lowerText, indicators, hasAIContentRequest),
                    triggers: this.findTriggers(lowerText, indicators)
                });
            }
        }

        // 按置信度排序
        requests.sort((a, b) => b.confidence - a.confidence);
        
        return requests;
    }

    /**
     * 计算媒体需求的置信度
     */
    calculateRequestConfidence(text, indicators, hasAIContentRequest) {
        let confidence = 0;
        
        // 关键词匹配分数
        const keywordMatches = indicators.keywords.filter(keyword => text.includes(keyword)).length;
        confidence += keywordMatches * 0.3;
        
        // 短语匹配分数
        const phraseMatches = indicators.phrases.filter(phrase => text.includes(phrase)).length;
        confidence += phraseMatches * 0.5;
        
        // AI内容请求分数
        if (hasAIContentRequest) {
            confidence += 0.4;
        }
        
        return Math.min(confidence, 1.0);
    }

    /**
     * 找到触发媒体需求的词汇
     */
    findTriggers(text, indicators) {
        const triggers = [];
        
        indicators.keywords.forEach(keyword => {
            if (text.includes(keyword)) {
                triggers.push(keyword);
            }
        });
        
        indicators.phrases.forEach(phrase => {
            if (text.includes(phrase)) {
                triggers.push(phrase);
            }
        });
        
        return triggers;
    }

    /**
     * 创建媒体展示组件
     */
    createMediaDisplays(relevantMedia, mediaRequests) {
        const displays = [];
        
        // 按媒体需求类型分组
        const groupedByType = this.groupMediaByType(relevantMedia);
        
        for (const request of mediaRequests) {
            const mediaForType = groupedByType[request.type] || [];
            
            if (mediaForType.length > 0) {
                displays.push(this.createSingleMediaDisplay(mediaForType, request));
            }
        }
        
        // 如果没有特定类型需求，创建混合展示
        if (displays.length === 0 && relevantMedia.length > 0) {
            displays.push(this.createMixedMediaDisplay(relevantMedia));
        }
        
        return displays;
    }

    /**
     * 按类型分组媒体
     */
    groupMediaByType(media) {
        const grouped = {};
        
        for (const item of media) {
            if (!grouped[item.type]) {
                grouped[item.type] = [];
            }
            grouped[item.type].push(item);
        }
        
        return grouped;
    }

    /**
     * 创建单一类型媒体展示
     */
    createSingleMediaDisplay(mediaList, request) {
        const displayId = this.generateDisplayId();
        const topMedia = mediaList.slice(0, this.maxDisplays);
        
        return {
            id: displayId,
            type: request.type,
            title: this.generateDisplayTitle(request.type, topMedia),
            description: this.generateDisplayDescription(request, topMedia),
            media: topMedia,
            confidence: request.confidence,
            triggers: request.triggers,
            timestamp: Date.now(),
            element: this.createDisplayElement(displayId, request.type, topMedia)
        };
    }

    /**
     * 创建混合媒体展示
     */
    createMixedMediaDisplay(mediaList) {
        const displayId = this.generateDisplayId();
        const topMedia = mediaList.slice(0, this.maxDisplays);
        
        return {
            id: displayId,
            type: 'mixed',
            title: '相关媒体资源',
            description: '根据您的需求为您推荐的相关内容',
            media: topMedia,
            confidence: 0.7,
            triggers: ['智能推荐'],
            timestamp: Date.now(),
            element: this.createMixedDisplayElement(displayId, topMedia)
        };
    }

    /**
     * 生成展示标题
     */
    generateDisplayTitle(type, mediaList) {
        const typeNames = {
            image: '图片',
            video: '视频',
            document: '资料'
        };
        
        const typeName = typeNames[type] || '媒体';
        
        if (mediaList.length > 0 && mediaList[0].matchedKeywords) {
            const keywords = mediaList[0].matchedKeywords.slice(0, 2);
            return `${keywords.join('、')}相关${typeName}`;
        }
        
        return `相关${typeName}`;
    }

    /**
     * 生成展示描述
     */
    generateDisplayDescription(request, mediaList) {
        const totalRelevance = mediaList.reduce((sum, media) => sum + media.relevanceScore, 0);
        const avgRelevance = totalRelevance / mediaList.length;
        
        let description = `为您推荐 ${mediaList.length} 个相关资源`;
        
        if (avgRelevance > 0.8) {
            description += '，相关性很高';
        } else if (avgRelevance > 0.6) {
            description += '，相关性较高';
        }
        
        if (request.triggers.length > 0) {
            description += `，基于"${request.triggers.slice(0, 2).join('、')}"等关键词匹配`;
        }
        
        return description;
    }

    /**
     * 创建展示DOM元素
     */
    createDisplayElement(displayId, type, mediaList) {
        const container = document.createElement('div');
        container.className = 'smart-media-display';
        container.id = displayId;
        
        container.innerHTML = `
            <div class="media-display-header">
                <i class="fas fa-${this.getTypeIcon(type)}"></i>
                <span class="media-type-name">${this.getTypeName(type)}</span>
                <button class="close-display" onclick="smartMediaDisplay.closeDisplay('${displayId}')">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="media-display-content">
                ${mediaList.map(media => this.createMediaItem(media)).join('')}
            </div>
            <div class="media-display-footer">
                <small class="relevance-info">
                    共 ${mediaList.length} 个资源，平均相关性 ${(mediaList.reduce((sum, m) => sum + m.relevanceScore, 0) / mediaList.length * 100).toFixed(0)}%
                </small>
            </div>
        `;
        
        this.addDisplayStyles(container);
        return container;
    }

    /**
     * 创建混合展示DOM元素
     */
    createMixedDisplayElement(displayId, mediaList) {
        const container = document.createElement('div');
        container.className = 'smart-media-display mixed';
        container.id = displayId;
        
        // 按类型分组
        const grouped = this.groupMediaByType(mediaList);
        
        container.innerHTML = `
            <div class="media-display-header">
                <i class="fas fa-layer-group"></i>
                <span class="media-type-name">相关媒体</span>
                <button class="close-display" onclick="smartMediaDisplay.closeDisplay('${displayId}')">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="media-display-content">
                ${Object.entries(grouped).map(([type, items]) => `
                    <div class="media-type-section">
                        <h4><i class="fas fa-${this.getTypeIcon(type)}"></i> ${this.getTypeName(type)}</h4>
                        <div class="media-items">
                            ${items.map(media => this.createMediaItem(media)).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        
        this.addDisplayStyles(container);
        return container;
    }

    /**
     * 创建单个媒体项
     */
    createMediaItem(media) {
        const relevancePercent = Math.round(media.relevanceScore * 100);
        
        if (media.type === 'image') {
            return `
                <div class="media-item image-item" data-relevance="${relevancePercent}">
                    <div class="media-preview">
                        <img src="${media.url}" alt="${media.title || media.filename}" 
                             onerror="this.src='images/placeholder.png'" 
                             onclick="smartMediaDisplay.showFullImage('${media.url}')">
                    </div>
                    <div class="media-info">
                        <div class="media-title">${media.title || media.filename}</div>
                        <div class="media-relevance">相关性: ${relevancePercent}%</div>
                        ${media.matchedKeywords ? `<div class="matched-keywords">${media.matchedKeywords.join(', ')}</div>` : ''}
                    </div>
                </div>
            `;
        } else if (media.type === 'video') {
            return `
                <div class="media-item video-item" data-relevance="${relevancePercent}">
                    <div class="media-preview">
                        <video controls preload="metadata" onclick="smartMediaDisplay.playVideo('${media.url}')">
                            <source src="${media.url}" type="video/mp4">
                            您的浏览器不支持视频播放
                        </video>
                        <div class="play-overlay">
                            <i class="fas fa-play"></i>
                        </div>
                    </div>
                    <div class="media-info">
                        <div class="media-title">${media.title || media.filename}</div>
                        <div class="media-relevance">相关性: ${relevancePercent}%</div>
                        ${media.matchedKeywords ? `<div class="matched-keywords">${media.matchedKeywords.join(', ')}</div>` : ''}
                    </div>
                </div>
            `;
        } else {
            return `
                <div class="media-item document-item" data-relevance="${relevancePercent}">
                    <div class="media-preview">
                        <i class="fas fa-file-alt"></i>
                    </div>
                    <div class="media-info">
                        <div class="media-title">${media.title || media.filename}</div>
                        <div class="media-relevance">相关性: ${relevancePercent}%</div>
                        <a href="${media.url}" target="_blank" class="view-document">查看文档</a>
                        ${media.matchedKeywords ? `<div class="matched-keywords">${media.matchedKeywords.join(', ')}</div>` : ''}
                    </div>
                </div>
            `;
        }
    }

    /**
     * 添加样式
     */
    addDisplayStyles(container) {
        if (!document.getElementById('smart-media-styles')) {
            const styles = document.createElement('style');
            styles.id = 'smart-media-styles';
            styles.textContent = `
                .smart-media-display {
                    border: 1px solid #e0e0e0;
                    border-radius: 8px;
                    margin: 10px 0;
                    background: white;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                    animation: slideInUp 0.3s ease-out;
                }

                @keyframes slideInUp {
                    from { transform: translateY(20px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }

                .media-display-header {
                    padding: 12px 16px;
                    border-bottom: 1px solid #f0f0f0;
                    display: flex;
                    align-items: center;
                    background: #f8f9fa;
                    border-radius: 8px 8px 0 0;
                }

                .media-display-header i {
                    margin-right: 8px;
                    color: #007bff;
                }

                .media-type-name {
                    font-weight: 600;
                    flex-grow: 1;
                }

                .close-display {
                    background: none;
                    border: none;
                    color: #999;
                    cursor: pointer;
                    padding: 4px;
                }

                .close-display:hover {
                    color: #666;
                }

                .media-display-content {
                    padding: 16px;
                }

                .media-type-section {
                    margin-bottom: 20px;
                }

                .media-type-section h4 {
                    margin: 0 0 12px 0;
                    color: #333;
                    font-size: 14px;
                }

                .media-items {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 12px;
                }

                .media-item {
                    border: 1px solid #e8e8e8;
                    border-radius: 6px;
                    overflow: hidden;
                    background: white;
                    transition: transform 0.2s, box-shadow 0.2s;
                }

                .media-item:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                }

                .media-preview {
                    position: relative;
                    height: 120px;
                    overflow: hidden;
                }

                .media-preview img, .media-preview video {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    cursor: pointer;
                }

                .media-preview i {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 100%;
                    height: 100%;
                    font-size: 32px;
                    color: #999;
                    background: #f5f5f5;
                }

                .play-overlay {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    background: rgba(0,0,0,0.7);
                    color: white;
                    border-radius: 50%;
                    width: 40px;
                    height: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    pointer-events: none;
                }

                .media-info {
                    padding: 8px 12px;
                }

                .media-title {
                    font-size: 13px;
                    font-weight: 500;
                    margin-bottom: 4px;
                    color: #333;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .media-relevance {
                    font-size: 11px;
                    color: #666;
                    margin-bottom: 4px;
                }

                .matched-keywords {
                    font-size: 10px;
                    color: #007bff;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .view-document {
                    font-size: 11px;
                    color: #007bff;
                    text-decoration: none;
                    display: inline-block;
                    margin-top: 4px;
                }

                .view-document:hover {
                    text-decoration: underline;
                }

                .media-display-footer {
                    padding: 8px 16px;
                    border-top: 1px solid #f0f0f0;
                    background: #f8f9fa;
                    font-size: 11px;
                    color: #666;
                }

                .relevance-info {
                    display: block;
                }
            `;
            document.head.appendChild(styles);
        }
    }

    /**
     * 获取类型图标
     */
    getTypeIcon(type) {
        const icons = {
            image: 'image',
            video: 'video',
            document: 'file-alt',
            mixed: 'layer-group'
        };
        return icons[type] || 'file';
    }

    /**
     * 获取类型名称
     */
    getTypeName(type) {
        const names = {
            image: '图片',
            video: '视频',
            document: '文档',
            mixed: '混合媒体'
        };
        return names[type] || '媒体';
    }

    /**
     * 显示媒体展示
     */
    async showMediaDisplays(displays) {
        const container = this.getOrCreateContainer();
        
        for (const display of displays) {
            if (!this.currentDisplays.has(display.id)) {
                container.appendChild(display.element);
                this.currentDisplays.set(display.id, display);
                
                // 延迟显示动画
                await new Promise(resolve => setTimeout(resolve, 100));
            }
        }
        
        // 限制显示数量
        this.limitDisplays();
    }

    /**
     * 获取或创建展示容器
     */
    getOrCreateContainer() {
        let container = document.getElementById('smart-media-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'smart-media-container';
            container.style.cssText = 'margin: 20px 0; max-height: 400px; overflow-y: auto;';
            
            // 插入到聊天容器中
            const chatContainer = document.querySelector('.chat-container, .message-container, #chatHistory');
            if (chatContainer) {
                chatContainer.appendChild(container);
            } else {
                document.body.appendChild(container);
            }
        }
        return container;
    }

    /**
     * 限制展示数量
     */
    limitDisplays() {
        const displays = Array.from(this.currentDisplays.values());
        if (displays.length > this.maxDisplays) {
            displays.sort((a, b) => a.timestamp - b.timestamp);
            const toRemove = displays.slice(0, displays.length - this.maxDisplays);
            
            for (const display of toRemove) {
                this.closeDisplay(display.id);
            }
        }
    }

    /**
     * 关闭展示
     */
    closeDisplay(displayId) {
        const display = this.currentDisplays.get(displayId);
        if (display && display.element) {
            display.element.style.animation = 'slideOutDown 0.3s ease-out';
            setTimeout(() => {
                if (display.element.parentNode) {
                    display.element.parentNode.removeChild(display.element);
                }
                this.currentDisplays.delete(displayId);
            }, 300);
        }
    }

    /**
     * 显示全屏图片
     */
    showFullImage(imageUrl) {
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.9); z-index: 10000; display: flex;
            align-items: center; justify-content: center; cursor: pointer;
        `;
        
        const img = document.createElement('img');
        img.src = imageUrl;
        img.style.cssText = 'max-width: 90%; max-height: 90%; object-fit: contain;';
        
        overlay.appendChild(img);
        overlay.onclick = () => document.body.removeChild(overlay);
        document.body.appendChild(overlay);
    }

    /**
     * 播放视频
     */
    playVideo(videoUrl) {
        console.log('播放视频:', videoUrl);
        // 可以扩展为全屏播放或其他播放逻辑
    }

    /**
     * 生成展示ID
     */
    generateDisplayId() {
        return `smart-display-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * 清理所有展示
     */
    clearAllDisplays() {
        for (const displayId of this.currentDisplays.keys()) {
            this.closeDisplay(displayId);
        }
    }

    /**
     * 获取当前展示统计
     */
    getDisplayStats() {
        const displays = Array.from(this.currentDisplays.values());
        const stats = {
            total: displays.length,
            byType: {},
            avgConfidence: 0
        };
        
        let totalConfidence = 0;
        for (const display of displays) {
            stats.byType[display.type] = (stats.byType[display.type] || 0) + 1;
            totalConfidence += display.confidence;
        }
        
        if (displays.length > 0) {
            stats.avgConfidence = totalConfidence / displays.length;
        }
        
        return stats;
    }
}

// 导出类
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SmartMediaDisplay;
} else {
    window.SmartMediaDisplay = SmartMediaDisplay;
}
