// PDF资源映射修复脚本
// 修复PDF资源与知识库记录不匹配的问题

console.log('📄 加载PDF资源映射修复脚本...');

// PDF资源管理器
window.pdfResourceManager = {
    // 已知的PDF文件列表
    availablePDFs: [
        'resources/documents/2025-08-05T16-20-13____________________________.pdf',
        'resources/documents/2025-08-05T16-22-19____________________________.pdf',
        'resources/documents/2025-08-05T16-28-02____________________________.pdf',
        'resources/documents/2025-08-05T16-34-59____________________________.pdf'
    ],
    
    // 知识库PDF映射（基于实际知识库记录）
    knowledgePDFMapping: {
        // 目前知识库中没有PDF记录，所以映射为空
        traditionalFoods: [],
        traditionalCrafts: [],
        traditionalOpera: [],
        traditionalArchitecture: [],
        culturalHeritage: []
    },
    
    // 初始化
    init() {
        console.log('🔧 初始化PDF资源管理器...');
        this.loadKnowledgePDFMapping();
        this.overrideMediaManager();
        console.log('✅ PDF资源管理器初始化完成');
    },
    
    // 加载知识库PDF映射
    async loadKnowledgePDFMapping() {
        try {
            console.log('📚 加载知识库PDF映射...');
            
            // 检查各个知识库是否有PDF记录
            const categories = ['traditionalFoods', 'traditionalCrafts', 'traditionalOpera'];
            
            for (const category of categories) {
                try {
                    const response = await fetch(`resources/knowledge/${category}/data.json`);
                    if (response.ok) {
                        const data = await response.json();
                        const pdfRecords = this.extractPDFRecords(data.resources);
                        this.knowledgePDFMapping[category] = pdfRecords;
                        console.log(`✅ ${category}: 找到 ${pdfRecords.length} 个PDF记录`);
                    }
                } catch (error) {
                    console.warn(`⚠️ 无法加载 ${category} 知识库:`, error);
                }
            }
            
            console.log('📊 PDF映射统计:', this.knowledgePDFMapping);
            
        } catch (error) {
            console.error('❌ 加载PDF映射失败:', error);
        }
    },
    
    // 从知识库资源中提取PDF记录
    extractPDFRecords(resources) {
        const pdfRecords = [];
        
        for (const [id, resource] of Object.entries(resources)) {
            if (resource.media) {
                const pdfMedia = resource.media.filter(media => 
                    media.type === 'document' || media.url.includes('.pdf')
                );
                
                if (pdfMedia.length > 0) {
                    pdfRecords.push({
                        resourceId: id,
                        resourceTitle: resource.title,
                        pdfFiles: pdfMedia
                    });
                }
            }
        }
        
        return pdfRecords;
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
        
        // 重写媒体需求检测
        manager.detectMediaRequests = function(text) {
            const mediaRequests = originalDetectMediaRequests.call(this, text);
            
            // 过滤掉没有知识库记录的PDF
            const filteredRequests = mediaRequests.map(request => {
                if (request.type === 'document') {
                    // 检查是否有对应的知识库记录
                    const hasKnowledgeRecord = this.checkPDFKnowledgeRecord(request.resources);
                    if (!hasKnowledgeRecord) {
                        console.log('⚠️ 检测到PDF请求，但知识库中没有对应记录，跳过PDF');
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
            
            // 清理PDF映射，只保留有知识库记录的
            this.cleanupPDFMappings();
        };
        
        // 添加PDF映射清理方法
        manager.cleanupPDFMappings = function() {
            console.log('🧹 清理PDF映射...');
            
            // 遍历所有映射，移除没有知识库记录的PDF
            for (const [keyword, resources] of this.keywordMappings) {
                const filteredResources = resources.filter(resource => {
                    if (resource.includes('.pdf')) {
                        // 检查是否有知识库记录
                        return this.checkPDFKnowledgeRecord([resource]);
                    }
                    return true;
                });
                
                if (filteredResources.length !== resources.length) {
                    console.log(`📄 清理关键词 "${keyword}" 的PDF映射: ${resources.length} -> ${filteredResources.length}`);
                    this.keywordMappings.set(keyword, filteredResources);
                }
            }
        };
        
        // 添加PDF知识库记录检查方法
        manager.checkPDFKnowledgeRecord = function(pdfResources) {
            for (const pdfResource of pdfResources) {
                // 检查是否有对应的知识库记录
                const hasRecord = this.findPDFKnowledgeRecord(pdfResource);
                if (hasRecord) {
                    return true;
                }
            }
            return false;
        };
        
        // 添加PDF知识库记录查找方法
        manager.findPDFKnowledgeRecord = function(pdfResource) {
            // 在知识库中查找对应的PDF记录
            for (const [category, records] of Object.entries(window.pdfResourceManager.knowledgePDFMapping)) {
                for (const record of records) {
                    for (const pdfFile of record.pdfFiles) {
                        if (pdfFile.url === pdfResource || pdfFile.url.includes(pdfResource.split('/').pop())) {
                            console.log(`✅ 找到PDF知识库记录: ${record.resourceTitle}`);
                            return record;
                        }
                    }
                }
            }
            return null;
        };
        
        console.log('✅ 媒体管理器方法已重写');
    },
    
    // 获取有效的PDF资源
    getValidPDFResources(category) {
        return this.knowledgePDFMapping[category] || [];
    },
    
    // 检查PDF是否有知识库记录
    hasKnowledgeRecord(pdfPath) {
        for (const records of Object.values(this.knowledgePDFMapping)) {
            for (const record of records) {
                for (const pdfFile of record.pdfFiles) {
                    if (pdfFile.url === pdfPath || pdfFile.url.includes(pdfPath.split('/').pop())) {
                        return true;
                    }
                }
            }
        }
        return false;
    },
    
    // 获取PDF统计信息
    getPDFStatistics() {
        const stats = {
            totalPDFs: this.availablePDFs.length,
            mappedPDFs: 0,
            unmappedPDFs: 0,
            categories: {}
        };
        
        // 统计各分类的PDF数量
        for (const [category, records] of Object.entries(this.knowledgePDFMapping)) {
            stats.categories[category] = records.length;
            stats.mappedPDFs += records.length;
        }
        
        stats.unmappedPDFs = stats.totalPDFs - stats.mappedPDFs;
        
        return stats;
    },
    
    // 显示PDF映射状态
    showPDFMappingStatus() {
        const stats = this.getPDFStatistics();
        console.log('📊 PDF映射状态:', stats);
        
        // 创建状态显示元素
        let statusElement = document.getElementById('pdf-mapping-status');
        if (!statusElement) {
            statusElement = document.createElement('div');
            statusElement.id = 'pdf-mapping-status';
            statusElement.style.cssText = `
                position: fixed;
                top: 150px;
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
            <div>📄 PDF映射状态</div>
            <div>总PDF数: ${stats.totalPDFs}</div>
            <div>已映射: ${stats.mappedPDFs}</div>
            <div>未映射: ${stats.unmappedPDFs}</div>
            <div>分类统计:</div>
            ${Object.entries(stats.categories).map(([cat, count]) => 
                `<div>  ${cat}: ${count}</div>`
            ).join('')}
        `;
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    // 延迟初始化，确保其他组件已加载
    setTimeout(() => {
        window.pdfResourceManager.init();
    }, 1500);
});

// 导出到全局
window.showPDFMappingStatus = () => {
    if (window.pdfResourceManager) {
        window.pdfResourceManager.showPDFMappingStatus();
    }
};

console.log('✅ PDF资源映射修复脚本加载完成');
