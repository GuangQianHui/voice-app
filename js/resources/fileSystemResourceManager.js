import { Utils } from '../utils/index.js';
import { FileUtils } from '../utils/file-utils.js';
import { ValidationUtils } from '../utils/validation-utils.js';

// 文件系统资源管理类
export class FileSystemResourceManager {
    constructor() {
        this.resources = {};
        this.isInitialized = false;
        this.init();
    }

    // 初始化
    async init() {
        try {
            if (this.isInitialized) {
                console.log('文件系统资源管理器已经初始化');
                return;
            }
            
            console.log('开始初始化文件系统资源管理器...');
            await this.loadResources();
            this.isInitialized = true;
            console.log('文件系统资源管理器初始化完成');
        } catch (error) {
            console.error('文件系统资源管理器初始化失败:', error);
            // 即使初始化失败，也标记为已初始化，避免重复尝试
            this.isInitialized = true;
            
            // 使用默认资源作为备用方案
            console.log('使用默认资源作为备用方案...');
            this.resources = this.getDefaultResources();
        }
    }

    // 从文件系统加载所有资源
    async loadResources() {
        try {
            console.log('正在从文件系统加载资源...');
            
            // 检查服务器是否可用
            try {
                const statusResponse = await fetch('/api/status', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    // 添加超时设置
                    signal: AbortSignal.timeout(5000)
                });
                
                if (!statusResponse.ok) {
                    throw new Error(`服务器响应异常: ${statusResponse.status}`);
                }
            } catch (statusError) {
                console.warn('服务器状态检查失败:', statusError.message);
                // 继续尝试加载资源，不因为状态检查失败而中断
            }
            
            try {
                // 强制从服务器获取最新数据，不使用缓存
                const response = await fetch('/api/resources/load-all?limit=100&_t=' + Date.now(), {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Cache-Control': 'no-cache',
                        'Pragma': 'no-cache'
                    },
                    // 添加超时设置
                    signal: AbortSignal.timeout(10000)
                });
                
                if (response.ok) {
                    const data = await response.json();
                    if (data.success && data.resources) {
                        this.resources = data.resources;
                        console.log('从文件系统成功加载资源:', Object.keys(this.resources).length, '个分类');
                        // 同时更新localStorage作为备份
                        localStorage.setItem('file_system_resource_library', JSON.stringify(this.resources));
                        return;
                    }
                }
            } catch (fetchError) {
                console.warn('从文件系统加载资源失败:', fetchError.message);
            }
            
            // 如果文件系统加载失败，尝试从localStorage加载
            console.log('文件系统加载失败，尝试从localStorage加载...');
            const saved = localStorage.getItem('file_system_resource_library');
            if (saved) {
                try {
                    this.resources = JSON.parse(saved);
                    console.log('从localStorage成功加载资源');
                } catch (parseError) {
                    console.warn('localStorage数据解析失败:', parseError.message);
                    this.resources = this.getDefaultResources();
                }
            } else {
                // 如果都没有，使用默认资源并保存到文件系统
                console.log('使用默认资源并保存到文件系统...');
                this.resources = this.getDefaultResources();
                try {
                    await this.saveToFileSystem();
                } catch (saveError) {
                    console.warn('保存到文件系统失败，但继续使用默认资源:', saveError);
                }
            }
            console.log('资源加载完成');
        } catch (error) {
            console.error('加载资源失败:', error);
            // 最后的备用方案：使用默认资源
            this.resources = this.getDefaultResources();
        }
    }

    // 保存资源到文件系统
    async saveToFileSystem() {
        try {
            console.log('开始保存资源到文件系统...');
            for (const [category, resources] of Object.entries(this.resources)) {
                try {
                    await this.saveResourceCategory(category, resources);
                } catch (categoryError) {
                    console.error(`保存分类 ${category} 失败:`, categoryError);
                    // 继续保存其他分类，不中断整个过程
                }
            }
            console.log('资源已保存到文件系统');
        } catch (error) {
            console.error('保存到文件系统失败:', error);
            throw error;
        }
    }

    // 保存资源分类
    async saveResourceCategory(category, resources) {
        // 防止重复保存
        const saveKey = `${category}_${Date.now()}`;
        if (this._savingCategories && this._savingCategories.has(category)) {
            console.log(`分类 ${category} 正在保存中，跳过重复保存`);
            return true;
        }
        
        if (!this._savingCategories) {
            this._savingCategories = new Set();
        }
        this._savingCategories.add(category);
        
        try {
            console.log(`开始保存分类 ${category} 的数据...`);
            console.log('保存的数据结构:', {
                category: category,
                name: this.getCategoryDisplayName(category),
                resourcesCount: Object.keys(resources).length,
                lastUpdated: new Date().toISOString()
            });
            
            const response = await fetch('/api/save-resource-category', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    category: category,
                    name: this.getCategoryDisplayName(category),
                    resources: resources,
                    lastUpdated: new Date().toISOString()
                }),
                // 添加超时设置
                signal: AbortSignal.timeout(15000)
            });

            if (!response.ok) {
                throw new Error(`保存分类 ${category} 失败: HTTP ${response.status}`);
            }

            const result = await response.json();
            if (!result.success) {
                throw new Error(result.error || '保存失败');
            }

            console.log(`分类 ${category} 保存成功:`, result);
            console.log('保存的文件路径:', result.filePath);
            return true;
        } catch (error) {
            console.error(`保存分类 ${category} 失败:`, error);
            // 不抛出错误，而是返回false，让调用者决定如何处理
            return false;
        } finally {
            // 移除保存状态
            if (this._savingCategories) {
                this._savingCategories.delete(category);
            }
        }
    }

    // 获取分类显示名称
    getCategoryDisplayName(category) {
        const categoryNames = {
            'traditionalFoods': '传统美食',
            'traditionalCrafts': '传统工艺',
            'traditionalOpera': '传统戏曲',
            'traditionalFestivals': '传统节日',
            'traditionalMedicine': '传统医药',
            'traditionalArchitecture': '传统建筑'
        };
        return categoryNames[category] || category;
    }

    // 添加资源
    async addResource(category, resourceData) {
        try {
            // 验证数据
            if (!ValidationUtils.isValidResourceData(resourceData)) {
                throw new Error('资源数据格式不正确');
            }

            if (!this.resources[category]) {
                this.resources[category] = {};
            }

            const resourceId = Utils.generateId();
            const resource = {
                id: resourceId,
                category: category, // 添加category字段
                ...resourceData,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            this.resources[category][resourceId] = resource;

            // 保存到文件系统
            await this.saveResourceCategory(category, this.resources[category]);

            // 更新localStorage
            localStorage.setItem('file_system_resource_library', JSON.stringify(this.resources));

            console.log(`资源 ${resourceId} 添加成功`);
            return resource;
        } catch (error) {
            console.error('添加资源失败:', error);
            throw error;
        }
    }

    // 使用指定ID添加资源（用于跨分类移动）
    async addResourceWithId(category, resourceId, resourceData) {
        try {
            // 验证数据
            if (!ValidationUtils.isValidResourceData(resourceData)) {
                throw new Error('资源数据格式不正确');
            }

            if (!this.resources[category]) {
                this.resources[category] = {};
            }

            // 检查ID是否已存在
            if (this.resources[category][resourceId]) {
                throw new Error(`资源ID ${resourceId} 在分类 ${category} 中已存在`);
            }

            const resource = {
                id: resourceId,
                category: category,
                ...resourceData,
                createdAt: resourceData.createdAt || new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            this.resources[category][resourceId] = resource;

            // 保存到文件系统
            await this.saveResourceCategory(category, this.resources[category]);

            // 更新localStorage
            localStorage.setItem('file_system_resource_library', JSON.stringify(this.resources));

            console.log(`资源 ${resourceId} 添加到分类 ${category} 成功`);
            return resource;
        } catch (error) {
            console.error('使用指定ID添加资源失败:', error);
            throw error;
        }
    }

    // 更新资源
    async updateResource(category, resourceId, updates) {
        try {
            console.log(`开始更新资源: ${category}/${resourceId}`);
            console.log('更新内容:', updates);
            
            // 验证参数
            if (!category || !resourceId) {
                throw new Error(`无效的参数: category=${category}, resourceId=${resourceId}`);
            }
            if (!this.resources[category]) {
                throw new Error(`分类不存在: ${category}`);
            }
            if (!this.resources[category][resourceId]) {
                throw new Error(`资源不存在: ${category}/${resourceId}`);
            }

            const resource = this.resources[category][resourceId];
            console.log('原始资源:', resource);
            
            const updatedResource = {
                ...resource,
                ...updates,
                updatedAt: new Date().toISOString()
            };
            
            console.log('更新后的资源:', updatedResource);

            this.resources[category][resourceId] = updatedResource;

            // 保存到文件系统
            console.log('开始保存到文件系统...');
            const saveResult = await this.saveResourceCategory(category, this.resources[category]);
            
            if (!saveResult) {
                throw new Error('文件系统保存失败');
            }

            // 更新localStorage
            localStorage.setItem('file_system_resource_library', JSON.stringify(this.resources));

            console.log(`资源 ${resourceId} 更新成功`);
            return updatedResource;
        } catch (error) {
            console.error('更新资源失败:', error);
            throw error;
        }
    }

    // 删除资源
    async deleteResource(category, resourceId) {
        try {
            if (!this.resources[category] || !this.resources[category][resourceId]) {
                throw new Error(`资源不存在: ${category}/${resourceId}`);
            }

            delete this.resources[category][resourceId];

            // 保存到文件系统
            await this.saveResourceCategory(category, this.resources[category]);

            // 更新localStorage
            localStorage.setItem('file_system_resource_library', JSON.stringify(this.resources));

            console.log(`资源 ${resourceId} 删除成功`);
            return true;
        } catch (error) {
            console.error('删除资源失败:', error);
            throw error;
        }
    }

    // 获取资源
    getResource(category, resourceId) {
        return this.resources[category]?.[resourceId] || null;
    }

    // 获取分类下的所有资源
    getResourcesByCategory(category) {
        return this.resources[category] || {};
    }

    // 获取所有资源
    getAllResources() {
        return this.resources;
    }

    // 获取指定分类的资源数量
    async getResourceCount(category) {
        try {
            if (!this.resources[category]) {
                return 0;
            }
            
            const categoryResources = this.resources[category];
            if (typeof categoryResources === 'object' && categoryResources.resources) {
                // 如果是新的数据结构
                return Object.keys(categoryResources.resources).length;
            } else if (Array.isArray(categoryResources)) {
                // 如果是数组结构
                return categoryResources.length;
            } else {
                // 如果是对象结构
                return Object.keys(categoryResources).length;
            }
        } catch (error) {
            console.error(`获取分类 ${category} 资源数量失败:`, error);
            return 0;
        }
    }

    // 获取所有分类的资源统计
    async getResourceCounts() {
        const counts = {};
        for (const category of Object.keys(this.resources)) {
            counts[category] = await this.getResourceCount(category);
        }
        return counts;
    }

    // 搜索资源（改进版：支持中文精确匹配与去除“图片/视频”等泛词）
    searchResources(query, category = null) {
        if (!query || typeof query !== 'string') {
            return [];
        }

        // 预处理查询：去除与媒体类型相关的泛词与口语助词，保留核心实体
        const normalize = (text) => (text || '').toLowerCase().trim();

        const removeGenericWords = (text) => {
            // 去除常见媒体与口语短语（不区分大小写，中文不受大小写影响）
            const patterns = [
                /(图片|照片|图像|相片|视频|影片|资料|文档|pdf)/gi,
                /(给我看看|我想看看|展示一下|请展示|请给我|给我|看看|展示|看一下|看下)/gi,
                /(相关|一下|的|一个|些)/gi
            ];
            let cleaned = text;
            for (const p of patterns) cleaned = cleaned.replace(p, '');
            return cleaned.replace(/\s+/g, ' ').trim();
        };

        const raw = normalize(query);
        const cleaned = removeGenericWords(raw);

        // 生成候选关键词：优先使用清理后的整句，再使用按空格拆分（兼容英文/拼音）
        const candidateTermsSet = new Set();
        if (cleaned) candidateTermsSet.add(cleaned);
        raw.split(/\s+/).forEach(t => t && candidateTermsSet.add(removeGenericWords(t)));
        const candidateTerms = Array.from(candidateTermsSet).filter(Boolean);

        const categories = category ? [category] : Object.keys(this.resources);
        const scored = [];

        const buildSearchableText = (res) => normalize([
            res.title || '',
            res.description || '',
            res.content || '',
            (res.tags || []).join(' '),
            (res.keywords || []).join(' ')
        ].join(' '));

        for (const cat of categories) {
            if (!this.resources[cat]) continue;

            for (const [id, resource] of Object.entries(this.resources[cat])) {
                const title = normalize(resource.title || '');
                const searchableText = buildSearchableText(resource);

                // 评分：精确匹配 > 标题包含 > 其它字段包含 > 反向包含
                let score = 0;
                let exactTitleMatch = false;

                for (const term of candidateTerms) {
                    if (!term) continue;
                    const t = normalize(term);

                    // 完整等于标题（强精确匹配）
                    if (t && title && (t === title)) {
                        exactTitleMatch = true;
                        score += 100; // 最高权重，确保排在最前
                        continue;
                    }

                    // 标题包含或被包含（较强匹配，解决“北京烤鸭图片”包含“北京烤鸭”的问题）
                    if ((title && (title.includes(t) || t.includes(title)))) {
                        score += 30;
                    }

                    // 其它字段包含（一般相关性）
                    if (searchableText.includes(t)) {
                        score += 10;
                    }
                }

                if (score > 0) {
                    scored.push({
                        ...resource,
                        category: cat,
                        id,
                        _score: score,
                        _exact: exactTitleMatch
                    });
                }
            }
        }

        // 排序：先按是否精确标题匹配，再按分数，从高到低
        scored.sort((a, b) => {
            if (a._exact !== b._exact) return a._exact ? -1 : 1;
            return b._score - a._score;
        });

        // 如果存在精确标题匹配，强制只返回这些精确项，避免“东坡肉”抢占“北京烤鸭”
        const exactMatches = scored.filter(r => r._exact);
        if (exactMatches.length > 0) {
            return exactMatches.map(({ _score, _exact, ...rest }) => rest);
        }

        // 否则返回按分数排序后的前若干个结果
        return scored.map(({ _score, _exact, ...rest }) => rest);
    }

    // 查找相关资源
    findRelevantResources(aiResponse, userQuery) {
        try {
            const relevantResources = [];
            const searchText = `${aiResponse} ${userQuery}`.toLowerCase();

            for (const [category, resources] of Object.entries(this.resources)) {
                for (const [id, resource] of Object.entries(resources)) {
                    // 检查关键词匹配
                    const keywords = resource.keywords || [];
                    const hasKeywordMatch = keywords.some(keyword => 
                        searchText.includes(keyword.toLowerCase())
                    );

                    // 检查标题和描述匹配
                    const titleMatch = resource.title && 
                        searchText.includes(resource.title.toLowerCase());
                    const descriptionMatch = resource.description && 
                        searchText.includes(resource.description.toLowerCase());

                    if (hasKeywordMatch || titleMatch || descriptionMatch) {
                        relevantResources.push({
                            ...resource,
                            category: category,
                            id: id
                        });
                    }
                }
            }

            // 按相关性排序（关键词匹配优先）
            relevantResources.sort((a, b) => {
                const aKeywords = a.keywords || [];
                const bKeywords = b.keywords || [];
                const aKeywordMatches = aKeywords.filter(keyword => 
                    searchText.includes(keyword.toLowerCase())
                ).length;
                const bKeywordMatches = bKeywords.filter(keyword => 
                    searchText.includes(keyword.toLowerCase())
                ).length;
                
                return bKeywordMatches - aKeywordMatches;
            });

            return relevantResources.slice(0, 5); // 最多返回5个相关资源
        } catch (error) {
            console.error('查找相关资源失败:', error);
            return [];
        }
    }

    // 显示资源面板
    showResourcePanel(resources) {
        try {
            // 等待DOM完全加载
            if (document.readyState !== 'complete') {
                console.log('DOM未完全加载，延迟执行showResourcePanel');
                setTimeout(() => this.showResourcePanel(resources), 100);
                return;
            }

            const mediaPanel = document.getElementById('media-panel');
            const resourceBubbles = document.getElementById('resource-bubbles');
            
            if (!mediaPanel) {
                console.error('找不到媒体面板元素 (media-panel)');
                return;
            }
            
            if (!resourceBubbles) {
                console.error('找不到资源气泡容器元素 (resource-bubbles)');
                return;
            }

            console.log('找到媒体面板和资源气泡容器，开始显示资源');

            resourceBubbles.innerHTML = ''; // 清空内容

            if (!resources || resources.length === 0) {
                // 显示默认内容
                resourceBubbles.innerHTML = `
                    <div class="text-center py-8">
                        <div class="text-gray-500 mb-4">
                            <i class="fa fa-search text-4xl mb-3"></i>
                            <p class="text-lg font-semibold">AI知识库</p>
                            <p class="text-sm">正在为您准备相关内容...</p>
                        </div>
                        <div class="space-y-2">
                            <div class="bg-gradient-to-r from-primary/10 to-secondary/10 p-3 rounded-lg">
                                <h4 class="font-semibold text-primary">传统美食</h4>
                                <p class="text-sm text-gray-600">北京烤鸭、麻婆豆腐、西湖醋鱼等</p>
                            </div>
                            <div class="bg-gradient-to-r from-secondary/10 to-accent/10 p-3 rounded-lg">
                                <h4 class="font-semibold text-secondary">传统工艺</h4>
                                <p class="text-sm text-gray-600">景泰蓝、苏绣、云锦等</p>
                            </div>
                            <div class="bg-gradient-to-r from-accent/10 to-primary/10 p-3 rounded-lg">
                                <h4 class="font-semibold text-accent">传统戏曲</h4>
                                <p class="text-sm text-gray-600">京剧、昆曲、越剧等</p>
                            </div>
                        </div>
                    </div>
                `;
            } else {
                console.log(`准备显示 ${resources.length} 个资源`);
                resources.forEach((resource, index) => {
                    const bubble = this.createResourceBubble(resource);
                    resourceBubbles.appendChild(bubble);
                });
            }

            // 显示面板
            mediaPanel.classList.remove('translate-x-full');
            console.log('资源面板显示成功');
        } catch (error) {
            console.error('显示资源面板失败:', error);
        }
    }

    // 创建资源气泡
    createResourceBubble(resource) {
        const bubble = document.createElement('div');
        bubble.className = 'bg-white rounded-lg shadow-md p-4 mb-4 border border-gray-200 hover:shadow-lg transition-shadow';

        let content = `
            <div class="flex items-start space-x-4">
                <div class="flex-shrink-0">
                    <div class="w-12 h-12 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg flex items-center justify-center text-white">
                        <i class="fa ${resource.icon || 'fa-utensils'} text-lg"></i>
                    </div>
                </div>
                <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="font-semibold text-gray-800 text-lg truncate">${resource.title || '未命名资源'}</h3>
                        <span class="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">${resource.category || '传统美食'}</span>
                    </div>
                    <p class="text-gray-600 text-sm mb-3 leading-relaxed">${resource.description || '暂无描述'}</p>
                    
                    ${resource.tags && resource.tags.length > 0 ? `
                        <div class="flex flex-wrap gap-1 mb-3">
                            ${resource.tags.slice(0, 5).map(tag => `<span class="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">${tag}</span>`).join('')}
                            ${resource.tags.length > 5 ? `<span class="text-gray-500 text-xs">+${resource.tags.length - 5}</span>` : ''}
                        </div>
                    ` : ''}
                    
                    ${resource.history ? `
                        <div class="mb-2">
                            <span class="text-xs font-medium text-gray-500">历史背景:</span>
                            <p class="text-xs text-gray-600 mt-1">${resource.history.substring(0, 100)}${resource.history.length > 100 ? '...' : ''}</p>
                        </div>
                    ` : ''}
                    
                    ${resource.features ? `
                        <div class="mb-2">
                            <span class="text-xs font-medium text-gray-500">特色:</span>
                            <p class="text-xs text-gray-600 mt-1">${resource.features.substring(0, 80)}${resource.features.length > 80 ? '...' : ''}</p>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

        // 添加媒体内容
        if (resource.media && resource.media.length > 0) {
            content += `
                <div class="mt-4 pt-3 border-t border-gray-100">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-xs font-medium text-gray-500">相关媒体</span>
                        <span class="text-xs text-gray-400">${resource.media.length}个文件</span>
                    </div>
                    <div class="flex space-x-2 overflow-x-auto pb-2">
            `;
            
            resource.media.forEach(file => {
                if (file.type === 'image') {
                    content += `
                        <div class="flex-shrink-0 relative group">
                            <img src="${file.url}" alt="${file.name}"
                                 class="w-16 h-16 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity border border-gray-200"
                                 onclick="previewMedia('${file.id || file.name}')">
                            <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg flex items-center justify-center">
                                <i class="fa fa-eye text-white opacity-0 group-hover:opacity-100 transition-opacity"></i>
                            </div>
                        </div>
                    `;
                } else if (file.type === 'video') {
                    content += `
                        <div class="flex-shrink-0 relative group">
                            <video src="${file.url}" class="w-16 h-16 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity border border-gray-200"
                                   onclick="previewMedia('${file.id || file.name}')">
                            </video>
                            <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg flex items-center justify-center">
                                <i class="fa fa-play text-white opacity-0 group-hover:opacity-100 transition-opacity"></i>
                            </div>
                        </div>
                    `;
                } else if (file.type === 'document') {
                    content += `
                        <div class="flex-shrink-0 relative group">
                            <div class="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg cursor-pointer hover:opacity-80 transition-opacity border border-gray-200 flex items-center justify-center"
                                 onclick="previewMedia('${file.id || file.name}')">
                                <i class="fa fa-file-pdf text-white text-lg"></i>
                            </div>
                            <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg flex items-center justify-center">
                                <i class="fa fa-eye text-white opacity-0 group-hover:opacity-100 transition-opacity"></i>
                            </div>
                        </div>
                    `;
                }
            });
            
            content += `
                    </div>
                </div>
            `;
        }

        // 添加底部信息
        content += `
            <div class="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <span>更新时间: ${new Date(resource.updatedAt || resource.createdAt).toLocaleDateString()}</span>
                <span class="flex items-center space-x-1">
                    <i class="fa fa-tag"></i>
                    <span>${resource.type || '传统美食'}</span>
                </span>
            </div>
        `;

        bubble.innerHTML = content;
        return bubble;
    }

    // 上传文件
    async uploadFile(file, category, resourceId) {
        try {
            // 验证文件
            if (!FileUtils.isValidFileType(file, ['image/*', 'video/*', 'audio/*', 'application/pdf'])) {
                throw new Error('不支持的文件类型');
            }

            if (!FileUtils.isValidFileSize(file, 50 * 1024 * 1024)) { // 50MB限制
                throw new Error('文件大小超过限制');
            }

            // 压缩图片
            let processedFile = file;
            if (FileUtils.isImageFile(file)) {
                processedFile = await FileUtils.compressImage(file, 0.8);
            }

            // 上传文件
            const formData = new FormData();
            formData.append('file', processedFile);
            formData.append('category', category);
            formData.append('resourceId', resourceId);

            console.log('开始上传文件:', {
                fileName: file.name,
                fileSize: file.size,
                fileType: file.type,
                category: category,
                resourceId: resourceId
            });

            const response = await fetch('/api/upload-file', {
                method: 'POST',
                body: formData,
                // 添加超时设置
                signal: AbortSignal.timeout(60000) // 增加超时时间到60秒
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('上传响应错误:', response.status, errorText);
                throw new Error(`文件上传失败: HTTP ${response.status} - ${errorText}`);
            }

            const result = await response.json();
            console.log('上传响应:', result);
            
            if (!result.success) {
                throw new Error(result.error || '上传失败');
            }

            // 返回标准化的文件对象
            const uploadedFile = {
                id: result.file?.id || result.filename,
                name: result.file?.name || result.originalName,
                type: result.file?.type || this.getFileType(file.name),
                url: result.file?.url || result.filePath,
                size: result.file?.size || result.size
            };

            console.log('文件上传成功:', uploadedFile);
            return uploadedFile;
        } catch (error) {
            console.error('文件上传失败:', error);
            // 返回null而不是抛出错误，让调用者决定如何处理
            return null;
        }
    }

    // 根据文件名获取文件类型
    getFileType(fileName) {
        const extension = fileName.split('.').pop().toLowerCase();
        const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'];
        const videoExtensions = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv', 'webm'];
        const audioExtensions = ['mp3', 'wav', 'ogg', 'aac', 'flac', 'm4a'];
        const documentExtensions = ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt'];

        if (imageExtensions.includes(extension)) return 'image';
        if (videoExtensions.includes(extension)) return 'video';
        if (audioExtensions.includes(extension)) return 'audio';
        if (documentExtensions.includes(extension)) return 'document';
        
        return 'unknown';
    }

    // 删除文件
    async deleteFile(fileId) {
        try {
            const response = await fetch('/api/delete-file', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ fileId }),
                // 添加超时设置
                signal: AbortSignal.timeout(10000)
            });

            if (!response.ok) {
                throw new Error(`文件删除失败: HTTP ${response.status}`);
            }

            const result = await response.json();
            if (!result.success) {
                throw new Error(result.error || '删除失败');
            }

            return true;
        } catch (error) {
            console.error('文件删除失败:', error);
            // 返回false而不是抛出错误，让调用者决定如何处理
            return false;
        }
    }

    // 获取默认资源
    getDefaultResources() {
        return {
            'traditionalFoods': {
                '西湖醋鱼': {
                    id: '西湖醋鱼',
                    title: '西湖醋鱼',
                    description: '杭州传统名菜，以草鱼为主料，配以醋、糖等调料烹制而成',
                    content: '西湖醋鱼是杭州的传统名菜，选用新鲜的草鱼，经过精心烹制，鱼肉鲜嫩，汤汁酸甜适中，是杭州"十大名菜"之一。',
                    category: 'traditionalFoods',
                    tags: ['杭州', '草鱼', '醋鱼', '传统名菜'],
                    keywords: ['西湖醋鱼', '杭州', '传统美食', '草鱼'],
                    media: [
                        {
                            id: '西湖醋鱼图片',
                            name: '西湖醋鱼.jpg',
                            type: 'image',
                            url: 'images/902d71300a7f1ac3efbb4308cffa5e8.jpg'
                        }
                    ],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                '东坡肉': {
                    id: '东坡肉',
                    title: '东坡肉',
                    description: '杭州名菜，肥而不腻，入口即化，采用五花肉慢炖而成',
                    content: '东坡肉由北宋文豪苏东坡创制，因他在黄州任官时改良红烧肉而得名。选用五花肉，先煎后炖，肥而不腻，入口即化，色泽红亮，香味浓郁。',
                    category: 'traditionalFoods',
                    tags: ['杭州', '东坡肉', '苏东坡', '传统名菜'],
                    keywords: ['东坡肉', '杭州', '传统美食', '苏东坡'],
                    media: [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                '龙井虾仁': {
                    id: '龙井虾仁',
                    title: '龙井虾仁',
                    description: '杭州名菜，以龙井茶香配虾仁，体现江南精致',
                    content: '龙井虾仁是杭州名菜，以龙井茶香配虾仁，体现江南精致。选用新鲜虾仁，配以龙井茶叶，清香爽口，营养丰富。',
                    category: 'traditionalFoods',
                    tags: ['杭州', '龙井茶', '虾仁', '传统名菜'],
                    keywords: ['龙井虾仁', '杭州', '传统美食', '龙井茶'],
                    media: [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            },
            'traditionalCrafts': {
                '景泰蓝': {
                    id: '景泰蓝',
                    title: '景泰蓝',
                    description: '中国传统工艺，以铜胎掐丝珐琅工艺制作',
                    content: '景泰蓝是中国传统工艺的杰出代表，以铜胎掐丝珐琅工艺制作，色彩绚丽，工艺精湛。',
                    category: 'traditionalCrafts',
                    tags: ['景泰蓝', '掐丝珐琅', '传统工艺'],
                    keywords: ['景泰蓝', '传统工艺', '掐丝珐琅'],
                    media: [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                '苏绣': {
                    id: '苏绣',
                    title: '苏绣',
                    description: '苏州传统刺绣工艺，以精细著称',
                    content: '苏绣是苏州传统刺绣工艺，以精细著称，是中国四大名绣之一。针法细腻，色彩雅致，图案精美。',
                    category: 'traditionalCrafts',
                    tags: ['苏绣', '苏州', '刺绣', '传统工艺'],
                    keywords: ['苏绣', '传统工艺', '刺绣', '苏州'],
                    media: [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            },
            'traditionalOpera': {
                '京剧': {
                    id: '京剧',
                    title: '京剧',
                    description: '中国国粹，以脸谱、唱腔、身段著称',
                    content: '京剧是中国国粹，以脸谱、唱腔、身段著称，被誉为"东方歌剧"。',
                    category: 'traditionalOpera',
                    tags: ['京剧', '国粹', '脸谱', '传统戏曲'],
                    keywords: ['京剧', '传统戏曲', '国粹', '脸谱'],
                    media: [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            }
        };
    }

    // 获取统计信息
    getStatistics() {
        const stats = {
            totalCategories: Object.keys(this.resources).length,
            totalResources: 0,
            totalMedia: 0,
            totalFileSize: 0,
            fileTypes: {},
            categories: {}
        };

        for (const [category, resources] of Object.entries(this.resources)) {
            const categoryStats = {
                resourceCount: Object.keys(resources).length,
                mediaCount: 0
            };

            for (const resource of Object.values(resources)) {
                stats.totalResources++;
                if (resource.media) {
                    categoryStats.mediaCount += resource.media.length;
                    stats.totalMedia += resource.media.length;
                    
                    // 统计文件类型
                    resource.media.forEach(file => {
                        const fileType = file.type || 'unknown';
                        stats.fileTypes[fileType] = (stats.fileTypes[fileType] || 0) + 1;
                        
                        // 估算文件大小（这里可以根据实际情况调整）
                        if (file.size) {
                            stats.totalFileSize += file.size;
                        }
                    });
                }
            }

            stats.categories[category] = categoryStats;
        }

        return stats;
    }

    // 导出资源
    exportResources(format = 'json') {
        switch (format.toLowerCase()) {
            case 'json':
                return JSON.stringify(this.resources, null, 2);
            case 'csv':
                return this.exportAsCSV();
            default:
                throw new Error('不支持的导出格式');
        }
    }

    // 导出为CSV格式
    exportAsCSV() {
        const headers = ['分类', 'ID', '标题', '描述', '标签', '关键词'];
        const rows = [];

        for (const [category, resources] of Object.entries(this.resources)) {
            for (const [id, resource] of Object.entries(resources)) {
                rows.push([
                    category,
                    id,
                    resource.title || '',
                    resource.description || '',
                    (resource.tags || []).join(';'),
                    (resource.keywords || []).join(';')
                ]);
            }
        }

        const csvContent = [headers, ...rows]
            .map(row => row.map(cell => `"${cell}"`).join(','))
            .join('\n');

        return csvContent;
    }

    // 导入资源
    async importResources(data, format = 'json') {
        try {
            let importedResources;

            switch (format.toLowerCase()) {
                case 'json':
                    importedResources = JSON.parse(data);
                    break;
                case 'csv':
                    importedResources = this.parseCSVFormat(data);
                    break;
                default:
                    throw new Error('不支持的导入格式');
            }

            // 验证导入的数据
            if (!this.isValidResourcesData(importedResources)) {
                throw new Error('导入的数据格式不正确');
            }

            this.resources = importedResources;
            await this.saveToFileSystem();
            localStorage.setItem('file_system_resource_library', JSON.stringify(this.resources));

            Utils.showNotification('资源导入成功', 'success');
            return true;
        } catch (error) {
            console.error('导入资源失败:', error);
            Utils.showNotification('导入资源失败: ' + error.message, 'error');
            return false;
        }
    }

    // 解析CSV格式
    parseCSVFormat(csv) {
        const lines = csv.split('\n');
        const resources = {};

        for (let i = 1; i < lines.length; i++) { // 跳过标题行
            const line = lines[i];
            if (!line.trim()) continue;

            const cells = line.split(',').map(cell => 
                cell.replace(/^"|"$/g, '').replace(/""/g, '"')
            );

            if (cells.length >= 6) {
                const [category, id, title, description, tags, keywords] = cells;

                if (!resources[category]) {
                    resources[category] = {};
                }

                resources[category][id] = {
                    id: id,
                    title: title,
                    description: description,
                    category: category,
                    tags: tags ? tags.split(';') : [],
                    keywords: keywords ? keywords.split(';') : [],
                    media: [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };
            }
        }

        return resources;
    }

    // 验证资源数据格式
    isValidResourcesData(data) {
        if (!data || typeof data !== 'object') return false;

        for (const [category, resources] of Object.entries(data)) {
            if (typeof resources !== 'object') return false;

            for (const [id, resource] of Object.entries(resources)) {
                if (!this.isValidResourceData(resource)) {
                    return false;
                }
            }
        }

        return true;
    }

    // 验证单个资源数据
    isValidResourceData(resource) {
        return resource && 
               typeof resource.id === 'string' &&
               typeof resource.title === 'string' &&
               typeof resource.description === 'string' &&
               typeof resource.category === 'string';
    }

    // 清理资源
    dispose() {
        this.resources = {};
        this.isInitialized = false;
        console.log('文件系统资源管理器已清理');
    }
} 