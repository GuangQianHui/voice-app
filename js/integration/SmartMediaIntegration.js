/**
 * 智能媒体集成脚本
 * 替换原有的硬编码媒体管理逻辑，实现与知识库的解耦合
 */
class SmartMediaIntegration {
    constructor() {
        this.mediaService = null;
        this.smartDisplay = null;
        this.initialized = false;
        this.originalMethods = new Map();
    }

    /**
     * 初始化智能媒体集成
     */
    async initialize() {
        try {
            console.log('🚀 开始初始化智能媒体集成...');
            
            // 初始化媒体服务
            this.mediaService = new MediaService();
            await this.mediaService.initialize();
            
            // 初始化智能展示
            this.smartDisplay = new SmartMediaDisplay(this.mediaService);
            
            // 替换原有方法
            this.replaceOriginalMethods();
            
            // 设置全局访问
            this.setupGlobalAccess();
            
            this.initialized = true;
            console.log('✅ 智能媒体集成初始化完成');
            
            // 显示升级通知
            this.showUpgradeNotification();
            
        } catch (error) {
            console.error('❌ 智能媒体集成初始化失败:', error);
        }
    }

    /**
     * 替换原有的媒体管理方法
     */
    replaceOriginalMethods() {
        // 备份原有方法
        if (window.smartResourceManager) {
            this.originalMethods.set('generateSmartMedia', window.smartResourceManager.generateSmartMedia);
            this.originalMethods.set('detectMediaRequests', window.smartResourceManager.detectMediaRequests);
            
            // 替换方法
            window.smartResourceManager.generateSmartMedia = this.generateSmartMedia.bind(this);
            window.smartResourceManager.detectMediaRequests = this.detectMediaRequests.bind(this);
        }

        // 替换全局智能资源发现功能
        if (window.intelligentResourceDiscovery) {
            this.originalMethods.set('discoverResources', window.intelligentResourceDiscovery.discoverResources);
            window.intelligentResourceDiscovery.discoverResources = this.discoverResources.bind(this);
        }

        // 替换对话管理器的媒体生成
        if (window.dialogueManager && window.dialogueManager.generateSmartMedia) {
            this.originalMethods.set('dialogueGenerateSmartMedia', window.dialogueManager.generateSmartMedia);
            window.dialogueManager.generateSmartMedia = this.generateSmartMedia.bind(this);
        }
    }

    /**
     * 新的智能媒体生成方法
     */
    async generateSmartMedia(aiReply, userMessage = '') {
        if (!this.initialized) {
            console.warn('⚠️ 智能媒体服务未初始化，使用原有方法');
            return this.fallbackToOriginal('generateSmartMedia', arguments);
        }

        try {
            console.log('🎨 使用新的智能媒体生成...');
            
            // 使用新的智能展示
            const displays = await this.smartDisplay.generateSmartDisplay(userMessage, aiReply, {
                autoShow: true,
                maxResults: 3,
                preferredTypes: ['image', 'video'],
                minRelevanceScore: 0.3
            });

            // 转换为原有格式以保持兼容性
            return this.convertToLegacyFormat(displays);

        } catch (error) {
            console.error('❌ 新媒体生成失败，回退到原方法:', error);
            return this.fallbackToOriginal('generateSmartMedia', arguments);
        }
    }

    /**
     * 新的媒体需求检测方法
     */
    async detectMediaRequests(text) {
        if (!this.initialized) {
            return this.fallbackToOriginal('detectMediaRequests', arguments);
        }

        try {
            // 使用新的智能分析
            const requests = this.smartDisplay.analyzeMediaRequests(text);
            
            // 转换为原有格式
            return {
                hasImageRequest: requests.some(r => r.type === 'image'),
                hasVideoRequest: requests.some(r => r.type === 'video'),
                hasDocumentRequest: requests.some(r => r.type === 'document'),
                requests: requests,
                matchedKeywords: this.extractKeywords(text),
                relevantResources: await this.findRelevantResources(text)
            };

        } catch (error) {
            console.error('❌ 新媒体检测失败:', error);
            return this.fallbackToOriginal('detectMediaRequests', arguments);
        }
    }

    /**
     * 新的资源发现方法
     */
    async discoverResources(query, options = {}) {
        if (!this.initialized) {
            return this.fallbackToOriginal('discoverResources', arguments);
        }

        try {
            const relevantMedia = await this.mediaService.findRelevantMedia(query, {
                mediaTypes: options.types || ['image', 'video', 'document'],
                maxResults: options.limit || 10,
                minRelevanceScore: options.minRelevance || 0.2
            });

            return {
                success: true,
                resources: relevantMedia,
                total: relevantMedia.length,
                query: query,
                timestamp: Date.now()
            };

        } catch (error) {
            console.error('❌ 资源发现失败:', error);
            return this.fallbackToOriginal('discoverResources', arguments);
        }
    }

    /**
     * 提取关键词（使用新的分析器）
     */
    extractKeywords(text) {
        if (this.mediaService && this.mediaService.keywordAnalyzer) {
            return this.mediaService.keywordAnalyzer.extractKeywords(text);
        }
        return [];
    }

    /**
     * 查找相关资源
     */
    async findRelevantResources(text) {
        return await this.mediaService.findRelevantMedia(text, {
            mediaTypes: ['image', 'video', 'document'],
            maxResults: 5,
            minRelevanceScore: 0.3
        });
    }

    /**
     * 转换为原有格式以保持兼容性
     */
    convertToLegacyFormat(displays) {
        const legacyDisplays = [];
        
        for (const display of displays) {
            // 创建原有格式的展示元素
            const legacyElement = this.createLegacyMediaDisplay(display);
            legacyDisplays.push(legacyElement);
        }
        
        return legacyDisplays;
    }

    /**
     * 创建兼容原有格式的媒体展示
     */
    createLegacyMediaDisplay(display) {
        const container = document.createElement('div');
        container.className = 'media-display smart-enhanced';
        container.innerHTML = `
            <div class="media-header">
                <h4><i class="fas fa-${this.smartDisplay.getTypeIcon(display.type)}"></i> ${display.title}</h4>
                <div class="media-stats">
                    <span class="relevance-badge">智能匹配 ${Math.round(display.confidence * 100)}%</span>
                </div>
            </div>
            <div class="media-content">
                <div class="media-description">${display.description}</div>
                <div class="media-grid">
                    ${display.media.map(media => this.createLegacyMediaItem(media)).join('')}
                </div>
            </div>
        `;
        
        return container;
    }

    /**
     * 创建兼容原有格式的媒体项
     */
    createLegacyMediaItem(media) {
        const relevancePercent = Math.round(media.relevanceScore * 100);
        
        return `
            <div class="media-item ${media.type}-item enhanced" data-relevance="${relevancePercent}">
                <div class="media-preview">
                    ${this.generateMediaPreview(media)}
                </div>
                <div class="media-info">
                    <div class="media-title">${media.title || media.filename}</div>
                    <div class="media-meta">
                        <span class="relevance">相关性: ${relevancePercent}%</span>
                        ${media.matchedKeywords ? `<span class="keywords">${media.matchedKeywords.slice(0, 2).join(', ')}</span>` : ''}
                    </div>
                </div>
                <div class="enhancement-badge">AI增强</div>
            </div>
        `;
    }

    /**
     * 生成媒体预览
     */
    generateMediaPreview(media) {
        switch (media.type) {
            case 'image':
                return `<img src="${media.url}" alt="${media.title || media.filename}" loading="lazy">`;
            case 'video':
                return `
                    <video preload="metadata" controls>
                        <source src="${media.url}" type="video/mp4">
                    </video>
                `;
            case 'document':
                return `
                    <div class="document-preview">
                        <i class="fas fa-file-alt"></i>
                        <a href="${media.url}" target="_blank">查看文档</a>
                    </div>
                `;
            default:
                return `<div class="unknown-media"><i class="fas fa-file"></i></div>`;
        }
    }

    /**
     * 回退到原有方法
     */
    fallbackToOriginal(methodName, args) {
        const originalMethod = this.originalMethods.get(methodName);
        if (originalMethod) {
            console.log(`🔄 回退到原有方法: ${methodName}`);
            return originalMethod.apply(this, args);
        }
        console.warn(`⚠️ 找不到原有方法: ${methodName}`);
        return [];
    }

    /**
     * 设置全局访问
     */
    setupGlobalAccess() {
        // 设置全局智能媒体管理器
        window.smartMediaIntegration = this;
        window.smartMediaService = this.mediaService;
        window.smartMediaDisplay = this.smartDisplay;

        // 提供便捷方法
        window.findSmartMedia = (text, options) => this.mediaService.findRelevantMedia(text, options);
        window.showSmartMedia = (userMsg, aiReply, options) => this.smartDisplay.generateSmartDisplay(userMsg, aiReply, options);
        
        // 提供媒体统计
        window.getMediaStats = () => this.mediaService.getMediaStats();
    }

    /**
     * 显示升级通知
     */
    showUpgradeNotification() {
        const notification = document.createElement('div');
        notification.className = 'smart-media-upgrade-notification';
        notification.innerHTML = `
            <div class="upgrade-content">
                <i class="fas fa-magic"></i>
                <div class="upgrade-text">
                    <h4>媒体系统已升级</h4>
                    <p>现在使用AI智能匹配，媒体展示更精准</p>
                </div>
                <button onclick="this.parentNode.parentNode.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        // 添加样式
        if (!document.getElementById('upgrade-notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'upgrade-notification-styles';
            styles.textContent = `
                .smart-media-upgrade-notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    z-index: 10000;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border-radius: 8px;
                    box-shadow: 0 4px 20px rgba(0,0,0,0.15);
                    animation: slideInRight 0.5s ease-out;
                }

                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }

                .upgrade-content {
                    display: flex;
                    align-items: center;
                    padding: 16px 20px;
                    gap: 12px;
                }

                .upgrade-content i.fa-magic {
                    font-size: 24px;
                    color: #ffd700;
                }

                .upgrade-text h4 {
                    margin: 0 0 4px 0;
                    font-size: 14px;
                    font-weight: 600;
                }

                .upgrade-text p {
                    margin: 0;
                    font-size: 12px;
                    opacity: 0.9;
                }

                .upgrade-content button {
                    background: none;
                    border: none;
                    color: white;
                    cursor: pointer;
                    padding: 4px;
                    opacity: 0.7;
                    transition: opacity 0.2s;
                }

                .upgrade-content button:hover {
                    opacity: 1;
                }
            `;
            document.head.appendChild(styles);
        }
        
        document.body.appendChild(notification);
        
        // 自动移除
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.5s ease-out';
                setTimeout(() => notification.remove(), 500);
            }
        }, 5000);
    }

    /**
     * 添加增强样式
     */
    addEnhancementStyles() {
        if (!document.getElementById('smart-media-enhancement-styles')) {
            const styles = document.createElement('style');
            styles.id = 'smart-media-enhancement-styles';
            styles.textContent = `
                .media-display.smart-enhanced {
                    border: 2px solid #e3f2fd;
                    background: linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%);
                    position: relative;
                }

                .media-display.smart-enhanced::before {
                    content: "AI增强";
                    position: absolute;
                    top: -8px;
                    left: 16px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 2px 8px;
                    border-radius: 4px;
                    font-size: 10px;
                    font-weight: 600;
                }

                .relevance-badge {
                    background: #e8f5e8;
                    color: #2e7d32;
                    padding: 2px 6px;
                    border-radius: 12px;
                    font-size: 10px;
                    font-weight: 600;
                }

                .media-item.enhanced {
                    position: relative;
                    transform: scale(1);
                    transition: all 0.3s ease;
                }

                .media-item.enhanced:hover {
                    transform: scale(1.02);
                    box-shadow: 0 4px 16px rgba(0,0,0,0.12);
                }

                .enhancement-badge {
                    position: absolute;
                    top: 4px;
                    right: 4px;
                    background: rgba(102, 126, 234, 0.9);
                    color: white;
                    padding: 1px 4px;
                    border-radius: 3px;
                    font-size: 8px;
                    font-weight: 600;
                }

                .media-meta {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 8px;
                }

                .media-meta .relevance {
                    color: #2e7d32;
                    font-weight: 600;
                    font-size: 10px;
                }

                .media-meta .keywords {
                    color: #1976d2;
                    font-size: 9px;
                    opacity: 0.8;
                }
            `;
            document.head.appendChild(styles);
        }
    }

    /**
     * 获取集成状态
     */
    getIntegrationStatus() {
        return {
            initialized: this.initialized,
            mediaService: !!this.mediaService,
            smartDisplay: !!this.smartDisplay,
            replacedMethods: Array.from(this.originalMethods.keys()),
            mediaStats: this.mediaService ? this.mediaService.getMediaStats() : null,
            timestamp: Date.now()
        };
    }

    /**
     * 禁用集成（恢复原有方法）
     */
    disable() {
        // 恢复原有方法
        for (const [methodName, originalMethod] of this.originalMethods) {
            if (methodName === 'generateSmartMedia' && window.smartResourceManager) {
                window.smartResourceManager.generateSmartMedia = originalMethod;
            } else if (methodName === 'detectMediaRequests' && window.smartResourceManager) {
                window.smartResourceManager.detectMediaRequests = originalMethod;
            } else if (methodName === 'discoverResources' && window.intelligentResourceDiscovery) {
                window.intelligentResourceDiscovery.discoverResources = originalMethod;
            } else if (methodName === 'dialogueGenerateSmartMedia' && window.dialogueManager) {
                window.dialogueManager.generateSmartMedia = originalMethod;
            }
        }

        // 清理显示
        if (this.smartDisplay) {
            this.smartDisplay.clearAllDisplays();
        }

        this.initialized = false;
        console.log('📴 智能媒体集成已禁用');
    }

    /**
     * 重新启用集成
     */
    async enable() {
        if (!this.initialized) {
            await this.initialize();
        } else {
            this.replaceOriginalMethods();
            console.log('🔄 智能媒体集成已重新启用');
        }
    }
}

// 自动初始化
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🎬 自动初始化智能媒体集成...');
    
    // 等待其他脚本加载
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    try {
        const integration = new SmartMediaIntegration();
        await integration.initialize();
        window.smartMediaIntegration = integration;
    } catch (error) {
        console.error('❌ 自动初始化失败:', error);
    }
});

// 导出类
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SmartMediaIntegration;
} else {
    window.SmartMediaIntegration = SmartMediaIntegration;
}
