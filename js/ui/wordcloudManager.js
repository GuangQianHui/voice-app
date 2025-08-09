/**
 * 词云图管理器
 * 负责生成和显示资源库的词云图
 */
export class WordcloudManager {
    constructor() {
        this.container = null;
        this.wordData = [];
        this.isInitialized = false;
    }

    /**
     * 初始化词云图管理器
     */
    async init() {
        try {
            this.container = document.getElementById('wordcloud-container');
            if (!this.container) {
                console.warn('词云图容器未找到');
                return;
            }

            // 加载资源库数据
            await this.loadResourceData();
            
            // 生成词云图
            await this.generateWordcloud();
            
            this.isInitialized = true;
            console.log('词云图管理器初始化完成');
        } catch (error) {
            console.error('词云图管理器初始化失败:', error);
        }
    }

    /**
     * 加载资源库数据
     */
    async loadResourceData() {
        try {
            // 模拟从资源库加载数据
            this.wordData = await this.generateWordData();
        } catch (error) {
            console.error('加载资源库数据失败:', error);
            this.wordData = this.getDefaultWordData();
        }
    }

    /**
     * 生成词云数据
     */
    async generateWordData() {
        // 这里可以从实际的资源库数据中提取关键词
        // 目前使用模拟数据
        const wordData = [
            // 传统美食相关词汇
            { text: "北京烤鸭", size: 40, category: "traditionalFoods", color: "#DC143C" },
            { text: "东坡肉", size: 35, category: "traditionalFoods", color: "#DC143C" },
            { text: "月饼", size: 30, category: "traditionalFoods", color: "#DC143C" },
            { text: "传统美食", size: 45, category: "traditionalFoods", color: "#DC143C" },
            { text: "宫廷菜", size: 25, category: "traditionalFoods", color: "#DC143C" },
            { text: "川菜", size: 20, category: "traditionalFoods", color: "#DC143C" },
            { text: "粤菜", size: 20, category: "traditionalFoods", color: "#DC143C" },
            { text: "鲁菜", size: 20, category: "traditionalFoods", color: "#DC143C" },
            { text: "苏菜", size: 20, category: "traditionalFoods", color: "#DC143C" },
            { text: "浙菜", size: 20, category: "traditionalFoods", color: "#DC143C" },
            { text: "闽菜", size: 20, category: "traditionalFoods", color: "#DC143C" },
            { text: "湘菜", size: 20, category: "traditionalFoods", color: "#DC143C" },
            { text: "徽菜", size: 20, category: "traditionalFoods", color: "#DC143C" },

            // 传统工艺相关词汇
            { text: "景泰蓝", size: 40, category: "traditionalCrafts", color: "#FFD700" },
            { text: "陶瓷工艺", size: 35, category: "traditionalCrafts", color: "#FFD700" },
            { text: "刺绣", size: 30, category: "traditionalCrafts", color: "#FFD700" },
            { text: "剪纸", size: 25, category: "traditionalCrafts", color: "#FFD700" },
            { text: "木雕", size: 25, category: "traditionalCrafts", color: "#FFD700" },
            { text: "石雕", size: 25, category: "traditionalCrafts", color: "#FFD700" },
            { text: "漆器", size: 20, category: "traditionalCrafts", color: "#FFD700" },
            { text: "玉雕", size: 20, category: "traditionalCrafts", color: "#FFD700" },
            { text: "金属工艺", size: 20, category: "traditionalCrafts", color: "#FFD700" },
            { text: "传统工艺", size: 45, category: "traditionalCrafts", color: "#FFD700" },

            // 传统戏曲相关词汇
            { text: "京剧", size: 40, category: "traditionalOpera", color: "#8B4513" },
            { text: "昆曲", size: 35, category: "traditionalOpera", color: "#8B4513" },
            { text: "越剧", size: 30, category: "traditionalOpera", color: "#8B4513" },
            { text: "豫剧", size: 25, category: "traditionalOpera", color: "#8B4513" },
            { text: "黄梅戏", size: 25, category: "traditionalOpera", color: "#8B4513" },
            { text: "评剧", size: 20, category: "traditionalOpera", color: "#8B4513" },
            { text: "川剧", size: 20, category: "traditionalOpera", color: "#8B4513" },
            { text: "粤剧", size: 20, category: "traditionalOpera", color: "#8B4513" },
            { text: "传统戏曲", size: 45, category: "traditionalOpera", color: "#8B4513" },
            { text: "国粹艺术", size: 30, category: "traditionalOpera", color: "#8B4513" },

            // 通用词汇
            { text: "非遗文化", size: 50, category: "general", color: "#2F2F2F" },
            { text: "传统文化", size: 45, category: "general", color: "#2F2F2F" },
            { text: "中华文化", size: 40, category: "general", color: "#2F2F2F" },
            { text: "传承", size: 35, category: "general", color: "#2F2F2F" },
            { text: "保护", size: 30, category: "general", color: "#2F2F2F" },
            { text: "发展", size: 30, category: "general", color: "#2F2F2F" }
        ];

        return wordData;
    }

    /**
     * 获取默认词云数据
     */
    getDefaultWordData() {
        return [
            { text: "非遗文化", size: 50, category: "general", color: "#2F2F2F" },
            { text: "传统文化", size: 45, category: "general", color: "#2F2F2F" },
            { text: "中华文化", size: 40, category: "general", color: "#2F2F2F" }
        ];
    }

    /**
     * 等待D3.js加载完成
     */
    async waitForD3() {
        return new Promise((resolve, reject) => {
            let attempts = 0;
            const maxAttempts = 50; // 5秒超时
            
            const checkD3 = () => {
                attempts++;
                if (window.d3 && window.d3.layout && window.d3.layout.cloud) {
                    console.log('D3.js和词云库加载成功');
                    resolve();
                } else if (attempts >= maxAttempts) {
                    console.warn('D3.js加载超时，使用备用方案');
                    reject(new Error('D3.js加载超时'));
                } else {
                    setTimeout(checkD3, 100);
                }
            };
            checkD3();
        });
    }

    /**
     * 生成词云图 - 优化版本
     */
    async generateWordcloud() {
        if (!this.container) {
            console.error('词云容器未找到');
            return;
        }

        try {
            // 检查D3.js和词云库是否可用
            if (!window.d3 || !window.d3.layout || !window.d3.layout.cloud) {
                console.warn('词云图依赖未加载，使用优化布局算法...');
                this.generateOptimizedWordCloud();
                return;
            }

            // 清空容器
            this.container.innerHTML = '';

            // 创建SVG容器
            const width = this.container.clientWidth;
            const height = this.container.clientHeight;

            const svg = d3.select(this.container)
                .append('svg')
                .attr('width', width)
                .attr('height', height);

            // 创建词云布局 - 优化参数
            const layout = d3.layout.cloud()
                .size([width, height])
                .words(this.wordData)
                .padding(5) // 增加间距
                .rotate(() => ~~(Math.random() * 2) * 90)
                .font('Noto Sans SC')
                .fontSize(d => d.size)
                .spiral('archimedean') // 使用阿基米德螺旋
                .on('end', (words) => {
                    // 绘制词云
                    svg.append('g')
                        .attr('transform', `translate(${width / 2},${height / 2})`)
                        .selectAll('text')
                        .data(words)
                        .enter().append('text')
                        .style('font-size', d => d.size + 'px')
                        .style('font-family', 'Noto Sans SC')
                        .style('font-weight', 'bold')
                        .style('fill', d => d.color)
                        .style('cursor', 'pointer')
                        .style('transition', 'all 0.3s ease')
                        .attr('text-anchor', 'middle')
                        .attr('transform', d => `translate(${d.x},${d.y})rotate(${d.rotate})`)
                        .text(d => d.text)
                        .on('mouseover', function() {
                            d3.select(this)
                                .style('fill', '#DC143C')
                                .style('font-size', d => (d.size + 5) + 'px')
                                .style('text-shadow', '2px 2px 4px rgba(0,0,0,0.3)');
                        })
                        .on('mouseout', function(d) {
                            d3.select(this)
                                .style('fill', d.color)
                                .style('font-size', d.size + 'px')
                                .style('text-shadow', 'none');
                        })
                        .on('click', (event, d) => {
                            this.handleWordClick(d);
                        });
                });

            // 开始布局计算
            layout.start();

        } catch (error) {
            console.error('生成词云图失败:', error);
            this.generateOptimizedWordCloud();
        }
    }

    /**
     * 生成优化的词云图（备用方案）
     */
    generateOptimizedWordCloud() {
        if (!this.container) return;

        // 清空容器
        this.container.innerHTML = '';

        // 设置容器样式
        this.container.style.position = 'relative';
        this.container.style.overflow = 'hidden';
        this.container.style.minHeight = '200px';
        this.container.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
        this.container.style.borderRadius = '8px';

        // 按大小排序，大的词汇优先放置
        const sortedWords = [...this.wordData].sort((a, b) => b.size - a.size);

        // 使用优化的布局算法
        const placedWords = [];
        const containerWidth = this.container.clientWidth;
        const containerHeight = this.container.clientHeight;

        sortedWords.forEach((word, index) => {
            const wordElement = document.createElement('div');
            wordElement.textContent = word.text;
            wordElement.style.cssText = `
                position: absolute;
                font-size: ${word.size}px;
                color: ${word.color};
                font-weight: bold;
                cursor: pointer;
                transition: all 0.3s ease;
                opacity: 0.9;
                user-select: none;
                white-space: nowrap;
                z-index: 1;
                text-shadow: 1px 1px 2px rgba(0,0,0,0.2);
                padding: 2px 4px;
                border-radius: 4px;
            `;

            // 计算词汇尺寸
            const wordWidth = this.calculateWordWidth(word.text, word.size);
            const wordHeight = word.size * 1.2;

            // 使用优化的位置查找算法
            const position = this.findOptimalPositionOptimized(
                containerWidth, 
                containerHeight, 
                wordWidth, 
                wordHeight, 
                placedWords
            );
            
            wordElement.style.left = `${position.x}px`;
            wordElement.style.top = `${position.y}px`;

            // 记录已放置的词汇位置
            placedWords.push({
                x: position.x,
                y: position.y,
                width: wordWidth + 10,
                height: wordHeight + 10,
                text: word.text
            });

            // 添加悬停效果
            wordElement.addEventListener('mouseenter', function() {
                this.style.opacity = '1';
                this.style.fontSize = `${word.size + 6}px`;
                this.style.color = '#f1c40f';
                this.style.fontWeight = 'bold';
                this.style.zIndex = '10';
                this.style.textShadow = '2px 2px 4px rgba(0,0,0,0.4)';
                this.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            });

            wordElement.addEventListener('mouseleave', function() {
                this.style.opacity = '0.9';
                this.style.fontSize = `${word.size}px`;
                this.style.color = word.color;
                this.style.fontWeight = 'bold';
                this.style.zIndex = '1';
                this.style.textShadow = '1px 1px 2px rgba(0,0,0,0.2)';
                this.style.backgroundColor = 'transparent';
            });

            // 添加点击效果
            wordElement.addEventListener('click', () => {
                this.handleWordClick(word);
            });

            this.container.appendChild(wordElement);
        });

        // 添加动画效果
        this.addWordCloudAnimation(this.container);
    }

    /**
     * 优化的位置查找算法
     */
    findOptimalPositionOptimized(containerWidth, containerHeight, wordWidth, wordHeight, placedWords) {
        const maxAttempts = 300;
        const centerX = containerWidth / 2 - wordWidth / 2;
        const centerY = containerHeight / 2 - wordHeight / 2;

        // 首先尝试中心位置
        if (this.isValidPositionOptimized(centerX, centerY, wordWidth, wordHeight, placedWords)) {
            return { x: centerX, y: centerY };
        }

        // 使用改进的螺旋搜索
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const angle = attempt * 0.3; // 更小的角度增量
            const radius = attempt * 3; // 更小的半径增量
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;

            // 确保位置在容器内
            if (x >= 5 && x <= containerWidth - wordWidth - 5 && 
                y >= 5 && y <= containerHeight - wordHeight - 5) {
                
                if (this.isValidPositionOptimized(x, y, wordWidth, wordHeight, placedWords)) {
                    return { x, y };
                }
            }
        }

        // 如果螺旋搜索失败，使用网格搜索
        const gridSize = Math.max(wordWidth, wordHeight) + 15;
        for (let x = 10; x < containerWidth - wordWidth - 10; x += gridSize) {
            for (let y = 10; y < containerHeight - wordHeight - 10; y += gridSize) {
                if (this.isValidPositionOptimized(x, y, wordWidth, wordHeight, placedWords)) {
                    return { x, y };
                }
            }
        }

        // 最后返回一个随机位置
        return {
            x: Math.random() * (containerWidth - wordWidth - 20) + 10,
            y: Math.random() * (containerHeight - wordHeight - 20) + 10
        };
    }

    /**
     * 优化的位置验证
     */
    isValidPositionOptimized(x, y, width, height, placedWords) {
        for (const placed of placedWords) {
            if (this.isOverlappingOptimized(
                x, y, width, height,
                placed.x, placed.y, placed.width, placed.height
            )) {
                return false;
            }
        }
        return true;
    }

    /**
     * 优化的重叠检测
     */
    isOverlappingOptimized(x1, y1, w1, h1, x2, y2, w2, h2) {
        const padding = 8; // 增加间距
        return !(x1 + w1 + padding < x2 || 
                x2 + w2 + padding < x1 || 
                y1 + h1 + padding < y2 || 
                y2 + h2 + padding < y1);
    }

    /**
     * 计算词汇宽度
     */
    calculateWordWidth(text, fontSize) {
        const temp = document.createElement('span');
        temp.style.cssText = `
            position: absolute;
            visibility: hidden;
            font-size: ${fontSize}px;
            font-weight: bold;
            white-space: nowrap;
        `;
        temp.textContent = text;
        document.body.appendChild(temp);
        const width = temp.offsetWidth;
        document.body.removeChild(temp);
        return width;
    }

    /**
     * 添加词云动画效果
     */
    addWordCloudAnimation(container) {
        const words = container.querySelectorAll('div');
        words.forEach((word, index) => {
            word.style.opacity = '0';
            word.style.transform = 'scale(0.5)';
            
            setTimeout(() => {
                word.style.transition = 'all 0.6s ease';
                word.style.opacity = '0.9';
                word.style.transform = 'scale(1)';
            }, index * 50);
        });
    }

    /**
     * 处理词云点击事件
     */
    handleWordClick(wordData) {
        console.log('点击词云词汇:', wordData);
        
        // 根据类别显示相关信息
        const categoryMap = {
            'traditionalFoods': '传统美食',
            'traditionalCrafts': '传统工艺', 
            'traditionalOpera': '传统戏曲',
            'general': '通用'
        };

        const category = categoryMap[wordData.category] || '未知类别';
        
        // 显示提示信息
        this.showNotification(`您点击了"${wordData.text}"，属于${category}类别`);
        
        // 这里可以添加更多交互功能，比如：
        // - 显示详细信息
        // - 跳转到相关页面
        // - 播放相关音频等
    }

    /**
     * 显示通知
     */
    showNotification(message) {
        // 创建临时通知元素
        const notification = document.createElement('div');
        notification.className = 'fixed top-20 right-4 bg-primary text-white px-4 py-2 rounded-lg shadow-lg z-50 transform transition-all duration-300';
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // 3秒后自动移除
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    /**
     * 显示错误状态
     */
    showErrorState() {
        if (this.container) {
            // 显示错误信息和备用文本显示
            this.container.innerHTML = `
                <div class="text-center p-4">
                    <i class="fa fa-exclamation-triangle text-4xl text-red-500 mb-2"></i>
                    <p class="text-sm text-gray-600 mb-4">词云图加载失败，显示文本列表</p>
                    <div class="text-left max-h-64 overflow-y-auto">
                        ${this.wordData.map(word => `
                            <div class="text-sm text-gray-700 mb-1 p-1 hover:bg-gray-100 rounded cursor-pointer" 
                                 onclick="this.style.color='#DC143C'; this.style.fontWeight='bold';">
                                ${word.text} (${word.size})
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
    }

    /**
     * 刷新词云图
     */
    async refresh() {
        if (this.isInitialized) {
            await this.loadResourceData();
            await this.generateWordcloud();
        }
    }

    /**
     * 销毁词云图管理器
     */
    destroy() {
        if (this.container) {
            this.container.innerHTML = '';
        }
        this.isInitialized = false;
    }
} 