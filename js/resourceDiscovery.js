// 动态资源发现系统
export class ResourceDiscoveryManager {
    constructor() {
        this.resourceConfig = null;
        this.discoveredResources = {
            images: [],
            videos: [],
            documents: [],
            audio: [],
            knowledge: []
        };
        this.isInitialized = false;
        this.lastScanTime = null;
    }

    async init() {
        try {
            console.log('🔍 开始初始化资源发现系统...');
            
            // 加载配置文件
            await this.loadConfig();
            
            // 扫描所有资源目录
            await this.scanAllResources();
            
            this.isInitialized = true;
            this.lastScanTime = new Date();
            
            console.log('✅ 资源发现系统初始化完成');
            console.log('📊 发现的资源:', this.getResourceSummary());
            
        } catch (error) {
            console.error('❌ 资源发现系统初始化失败:', error);
            throw error;
        }
    }

    async loadConfig() {
        try {
            const response = await fetch('resources/config.json');
            if (!response.ok) {
                throw new Error(`无法加载配置文件: ${response.status}`);
            }
            this.resourceConfig = await response.json();
            console.log('📄 配置文件加载成功');
        } catch (error) {
            console.error('❌ 配置文件加载失败:', error);
            // 使用默认配置
            this.resourceConfig = this.getDefaultConfig();
        }
    }

    async scanAllResources() {
        const directories = ['images', 'videos', 'documents', 'audio', 'knowledge'];
        
        for (const dir of directories) {
            try {
                console.log(`🔍 扫描 ${dir} 目录...`);
                const resources = await this.scanDirectory(dir);
                this.discoveredResources[dir] = resources;
                console.log(`✅ ${dir} 扫描完成，发现 ${resources.length} 个文件`);
            } catch (error) {
                console.warn(`⚠️ 扫描 ${dir} 目录失败:`, error);
                this.discoveredResources[dir] = [];
            }
        }
    }

    async scanDirectory(directoryType) {
        const resources = [];
        const basePath = `resources/${directoryType}`;
        
        try {
            // 尝试获取目录列表 - 由于浏览器安全限制，我们需要使用特殊方法
            const discoveredFiles = await this.discoverFilesInDirectory(basePath);
            
            for (const file of discoveredFiles) {
                const resource = await this.analyzeResource(file, directoryType);
                if (resource) {
                    resources.push(resource);
                }
            }
        } catch (error) {
            console.warn(`⚠️ 无法扫描目录 ${basePath}:`, error);
            // 回退到预定义的文件列表
            return this.getFallbackResources(directoryType);
        }
        
        return resources;
    }

    async discoverFilesInDirectory(basePath) {
        // 由于浏览器安全限制，无法直接列出目录内容
        // 我们尝试通过几种方法来发现文件：
        
        // 方法1: 尝试访问已知的文件模式
        const possibleFiles = await this.tryKnownFilePatterns(basePath);
        
        // 方法2: 检查配置文件中提到的文件
        const configFiles = await this.getFilesFromConfig(basePath);
        
        // 方法3: 使用索引文件（如果存在）
        const indexFiles = await this.tryIndexFile(basePath);
        
        // 合并所有发现的文件
        const allFiles = [...new Set([...possibleFiles, ...configFiles, ...indexFiles])];
        
        return allFiles;
    }

    async tryKnownFilePatterns(basePath) {
        const files = [];
        const directoryType = basePath.split('/').pop();
        
        // 基于已知的时间戳模式尝试文件
        const timePatterns = [
            '2025-08-03T20-19-22',
            '2025-08-03T21-03-23',
            '2025-08-03T21-04-18',
            '2025-08-03T21-22-29',
            '2025-08-03T21-25-43',
            '2025-08-03T21-32-46',
            '2025-08-03T21-36-28',
            '2025-08-03T21-37-02',
            '2025-08-03T21-37-19',
            '2025-08-03T21-38-08',
            '2025-08-03T21-48-32',
            '2025-08-03T21-48-44',
            '2025-08-03T21-48-59',
            '2025-08-03T21-54-30',
            '2025-08-03T21-54-43',
            '2025-08-03T21-55-09',
            '2025-08-03T21-55-22',
            '2025-08-03T21-56-37',
            '2025-08-03T22-00-49',
            '2025-08-03T22-01-08',
            '2025-08-03T23-45-18',
            '2025-08-04T00-25-45',
            '2025-08-04T00-26-43',
            '2025-08-04T00-39-05',
            '2025-08-04T00-40-55',
            '2025-08-04T00-42-51',
            '2025-08-04T01-42-09',
            '2025-08-04T01-42-16',
            '2025-08-04T01-59-29',
            '2025-08-05T12-33-16',
            '2025-08-05T12-34-10',
            '2025-08-05T15-39-22',
            '2025-08-05T15-43-21',
            '2025-08-05T15-45-20',
            '2025-08-05T16-14-43',
            '2025-08-05T16-15-10',
            '2025-08-05T16-19-55',
            '2025-08-05T16-19-56',
            '2025-08-05T16-20-13',
            '2025-08-05T16-22-19',
            '2025-08-05T16-28-02',
            '2025-08-05T16-28-31',
            '2025-08-05T16-28-48',
            '2025-08-05T16-34-59',
            '2025-08-05T16-37-37',
            '2025-08-05T16-39-01',
            '2025-08-05T16-39-38',
            '2025-08-05T16-39-53',
            '2025-08-05T16-41-28',
            '2025-08-05T16-42-27',
            '2025-08-05T18-46-34',
            '2025-08-05T18-49-52',
            '2025-08-05T18-58-03',
            '2025-08-07T04-43-25',
            '2025-08-07T04-43-58',
            '2025-08-07T04-58-03',
            '2025-08-07T06-50-40',
            '2025-08-07T07-43-25',
            '2025-08-07T07-47-52',
            '2025-08-07T07-49-06',
            '2025-08-07T07-49-35',
            '2025-08-07T07-55-19',
            '2025-08-07T08-02-34',
            '2025-08-07T08-15-06',
            '2025-08-07T08-15-41',
            '2025-08-07T08-36-38'
        ];

        const extensions = this.getExtensionsForType(directoryType);
        
        for (const pattern of timePatterns) {
            for (const ext of extensions) {
                const fileName = `${pattern}_____________.${ext}`;
                const filePath = `${basePath}/${fileName}`;
                
                if (await this.fileExists(filePath)) {
                    files.push(filePath);
                }
            }
        }
        
        return files;
    }

    async fileExists(filePath) {
        try {
            const response = await fetch(filePath, { method: 'HEAD' });
            return response.ok;
        } catch {
            return false;
        }
    }

    getExtensionsForType(directoryType) {
        const typeMap = {
            images: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
            videos: ['mp4', 'webm', 'ogg', 'mov'],
            documents: ['pdf', 'doc', 'docx', 'ppt', 'pptx'],
            audio: ['mp3', 'wav', 'ogg', 'm4a'],
            knowledge: ['json', 'md', 'txt', 'html']
        };
        return typeMap[directoryType] || [];
    }

    async getFilesFromConfig(basePath) {
        // 从配置文件中获取可能的文件引用
        return [];
    }

    async tryIndexFile(basePath) {
        // 尝试读取索引文件
        const indexPaths = [
            `${basePath}/index.json`,
            `${basePath}/manifest.json`,
            `${basePath}/files.json`
        ];
        
        for (const indexPath of indexPaths) {
            try {
                const response = await fetch(indexPath);
                if (response.ok) {
                    const indexData = await response.json();
                    if (indexData.files && Array.isArray(indexData.files)) {
                        return indexData.files.map(file => `${basePath}/${file}`);
                    }
                }
            } catch {
                // 继续尝试下一个索引文件
            }
        }
        
        return [];
    }

    async analyzeResource(filePath, directoryType) {
        try {
            const fileName = filePath.split('/').pop();
            const extension = fileName.split('.').pop().toLowerCase();
            
            // 验证文件是否真实存在
            if (!(await this.fileExists(filePath))) {
                return null;
            }
            
            const resource = {
                path: filePath,
                name: fileName,
                type: directoryType,
                extension: extension,
                category: this.categorizeResource(fileName, directoryType),
                tags: this.generateTags(fileName, directoryType),
                displayName: this.generateDisplayName(fileName, directoryType),
                metadata: await this.extractMetadata(filePath, directoryType)
            };
            
            return resource;
        } catch (error) {
            console.warn(`⚠️ 分析资源失败 ${filePath}:`, error);
            return null;
        }
    }

    categorizeResource(fileName, directoryType) {
        // 基于文件名和类型推断分类
        const categories = {
            '2025-08-03T21-04-18': 'traditionalFoods',
            '2025-08-03T21-48': 'traditionalFoods',
            '2025-08-03T21-54': 'traditionalFoods',
            '2025-08-03T20-19-22': 'traditionalCrafts',
            '2025-08-03T21-22-29': 'traditionalCrafts',
            '2025-08-03T21-36-28': 'traditionalCrafts',
            '2025-08-04T00-25': 'traditionalCrafts',
            '2025-08-05T16-14': 'traditionalOpera',
            '2025-08-05T16-15': 'traditionalOpera',
            '2025-08-05T16-19': 'traditionalOpera',
            '2025-08-05T12-33': 'traditionalArchitecture',
            '2025-08-05T12-34': 'traditionalArchitecture',
            '2025-08-05T15-39': 'traditionalArchitecture',
            '2025-08-07T04-43': 'traditionalCrafts',
                    '2025-08-07T07-43': 'traditionalCrafts',
        '2025-08-08T06-45': 'traditionalFestivals',
        '2025-08-08T07-00': 'traditionalMedicine',
        '2025-08-08T07-10': 'traditionalArchitecture'
        };

        for (const [pattern, category] of Object.entries(categories)) {
            if (fileName.includes(pattern)) {
                return category;
            }
        }

        return 'common';
    }

    generateTags(fileName, directoryType) {
        const tags = [directoryType];
        const category = this.categorizeResource(fileName, directoryType);
        
        if (category !== 'common') {
            tags.push(category);
        }

        // 基于时间添加标签
        if (fileName.includes('2025-08-03')) tags.push('早期资源');
        if (fileName.includes('2025-08-04')) tags.push('中期资源');
        if (fileName.includes('2025-08-05')) tags.push('近期资源');
        if (fileName.includes('2025-08-07')) tags.push('最新资源');

        return tags;
    }

    generateDisplayName(fileName, directoryType) {
        const category = this.categorizeResource(fileName, directoryType);
        const categoryNames = {
            traditionalFoods: '传统美食',
            traditionalCrafts: '传统工艺',
            traditionalOpera: '传统戏曲',
            traditionalFestivals: '传统节日',
            traditionalArchitecture: '传统建筑',
            traditionalMedicine: '传统医药'
        };

        const baseName = categoryNames[category] || '传统文化';
        const typeNames = {
            images: '图片',
            videos: '视频',
            documents: '文档',
            audio: '音频'
        };

        return `${baseName}${typeNames[directoryType] || '资源'}`;
    }

    async extractMetadata(filePath, directoryType) {
        // 提取文件元数据
        try {
            const response = await fetch(filePath, { method: 'HEAD' });
            const metadata = {
                size: response.headers.get('content-length'),
                lastModified: response.headers.get('last-modified'),
                contentType: response.headers.get('content-type')
            };
            return metadata;
        } catch {
            return {};
        }
    }

    getFallbackResources(directoryType) {
        // 预定义的回退资源列表（基于实际扫描结果）
        const fallbackMap = {
            images: [
                'resources/images/2025-08-03T20-19-22_____________.jpg',
                'resources/images/2025-08-03T21-03-23_____________.jpg',
                'resources/images/2025-08-03T21-04-18_____________.jpeg',
                'resources/images/2025-08-03T21-22-29_____________.jpg',
                'resources/images/2025-08-03T21-25-43_______.jpg'
            ],
            videos: [
                'resources/videos/2025-08-03T21-22-29__________.mp4',
                'resources/videos/2025-08-04T01-42-16______________________.mp4',
                'resources/videos/2025-08-05T16-19-56_________________________.mp4'
            ],
            documents: [
                'resources/documents/2025-08-05T16-20-13____________________________.pdf',
                'resources/documents/2025-08-05T16-22-19____________________________.pdf'
            ],
            audio: [],
            knowledge: []
        };

        return (fallbackMap[directoryType] || []).map(path => ({
            path: path,
            name: path.split('/').pop(),
            type: directoryType,
            category: this.categorizeResource(path.split('/').pop(), directoryType),
            displayName: this.generateDisplayName(path.split('/').pop(), directoryType),
            tags: this.generateTags(path.split('/').pop(), directoryType),
            metadata: {}
        }));
    }

    getDefaultConfig() {
        return {
            structure: {
                images: { allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'] },
                videos: { allowedExtensions: ['.mp4', '.mov', '.webm'] },
                documents: { allowedExtensions: ['.pdf', '.doc', '.docx'] },
                audio: { allowedExtensions: ['.mp3', '.wav', '.m4a'] },
                knowledge: { allowedExtensions: ['.json', '.md', '.txt'] }
            }
        };
    }

    // 搜索资源
    searchResources(query, options = {}) {
        const { type, category, tags } = options;
        let results = [];

        // 收集所有资源
        for (const [resourceType, resources] of Object.entries(this.discoveredResources)) {
            if (type && type !== resourceType) continue;
            
            for (const resource of resources) {
                if (category && resource.category !== category) continue;
                if (tags && !tags.some(tag => resource.tags.includes(tag))) continue;
                
                // 文本匹配
                const searchText = `${resource.displayName} ${resource.name} ${resource.tags.join(' ')}`.toLowerCase();
                if (query && !searchText.includes(query.toLowerCase())) continue;
                
                results.push(resource);
            }
        }

        return results;
    }

    getResourcesByCategory(category) {
        const results = [];
        for (const resources of Object.values(this.discoveredResources)) {
            results.push(...resources.filter(r => r.category === category));
        }
        return results;
    }

    getResourcesByType(type) {
        return this.discoveredResources[type] || [];
    }

    getResourceSummary() {
        const summary = {};
        for (const [type, resources] of Object.entries(this.discoveredResources)) {
            summary[type] = resources.length;
        }
        return summary;
    }

    async refresh() {
        console.log('🔄 刷新资源库...');
        await this.scanAllResources();
        this.lastScanTime = new Date();
        console.log('✅ 资源库刷新完成');
    }
}
