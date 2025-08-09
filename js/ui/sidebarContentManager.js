/**
 * 侧边栏内容管理器 - 专门处理侧边栏内的各种内容展示
 * 包括词云、资源气泡、图片滚动等功能
 */

class SidebarContentManager {
  constructor(sidebarManager) {
    this.sidebarManager = sidebarManager;
    this.sections = {
      wordCloud: 'wordcloud-container',
      resourceBubbles: 'resource-bubbles',
      imageScroll: 'image-scroll-container',
      ringProgress: 'ring-container'
    };
    
    this.wordCloudData = [];
    this.resourceData = [];
    this.imageData = [];
    this.ringData = [];
    
    this.init();
  }

  /**
   * 初始化内容管理器
   */
  init() {
    this.setupEventListeners();
    this.initializeSections();
  }

  /**
   * 设置事件监听器
   */
  setupEventListeners() {
    // 监听侧边栏打开事件
    this.sidebarManager.on('opened', () => {
      this.refreshAllSections();
    });

    // 监听断点变化事件
    this.sidebarManager.on('breakpointChanged', ({ isMobile }) => {
      this.handleBreakpointChange(isMobile);
    });
  }

  /**
   * 初始化各个区域
   */
  initializeSections() {
    this.initializeWordCloud();
    this.initializeResourceBubbles();
    this.initializeImageScroll();
    this.initializeRingProgress();
  }

  /**
   * 初始化词云区域
   */
  initializeWordCloud() {
    const container = document.getElementById(this.sections.wordCloud);
    if (!container) return;

    container.innerHTML = `
      <div class="text-center text-inkLight py-8">
        <i class="fa fa-cloud text-4xl mb-4 text-primary opacity-50"></i>
        <p class="text-lg font-medium">词云图区域</p>
        <p class="text-sm mt-2 text-gray-500">知识库关键词将在此以词云形式展示</p>
      </div>
    `;
  }

  /**
   * 初始化资源气泡区域
   */
  initializeResourceBubbles() {
    const container = document.getElementById(this.sections.resourceBubbles);
    if (!container) return;

    container.innerHTML = `
      <div class="text-center text-inkLight py-8">
        <i class="fa fa-lightbulb text-4xl mb-4 text-primary opacity-50"></i>
        <p class="text-lg font-medium">AI资源库</p>
        <p class="text-sm mt-2 text-gray-500">当AI回答问题时，相关资源将在此以冒泡形式展示</p>
      </div>
    `;
  }

  /**
   * 初始化图片滚动区域
   */
  initializeImageScroll() {
    const container = document.getElementById(this.sections.imageScroll);
    if (!container) return;

    container.innerHTML = `
      <div class="text-center text-inkLight py-8">
        <i class="fa fa-images text-4xl mb-4 text-primary opacity-50"></i>
        <p class="text-lg font-medium">图片滚动区域</p>
        <p class="text-sm mt-2 text-gray-500">文化图片将在此以滚动形式展示</p>
      </div>
    `;
  }

  /**
   * 初始化环形进度图区域
   */
  initializeRingProgress() {
    const container = document.getElementById(this.sections.ringProgress);
    if (!container) return;

    // 分类数据
    const categories = [
      {
        name: "非遗文化",
        icon: "fa-landmark",
        color: "#ef4444",
        count: 156,
        total: 546,
        description: "传统文化遗产"
      },
      {
        name: "传统工艺",
        icon: "fa-hammer",
        color: "#f59e0b",
        count: 89,
        total: 546,
        description: "手工技艺传承"
      },
      {
        name: "传统美食",
        icon: "fa-utensils",
        color: "#10b981",
        count: 234,
        total: 546,
        description: "地方特色美食"
      },
      {
        name: "戏曲艺术",
        icon: "fa-music",
        color: "#8b5cf6",
        count: 67,
        total: 546,
        description: "传统戏曲文化"
      }
    ];

    this.ringData = categories;
    this.renderRingProgress();
  }

  /**
   * 更新词云数据
   */
  updateWordCloud(data) {
    this.wordCloudData = data || [];
    this.renderWordCloud();
  }

  /**
   * 渲染词云
   */
  renderWordCloud() {
    const container = document.getElementById(this.sections.wordCloud);
    if (!container) return;

    if (!this.wordCloudData.length) {
      this.showEmptyState(container, '暂无词云数据');
      return;
    }

    const wordCloudHTML = this.generateWordCloudHTML(this.wordCloudData);
    container.innerHTML = wordCloudHTML;
  }

  /**
   * 生成词云HTML - 改进显示效果
   */
  generateWordCloudHTML(words) {
    // 定义更好的颜色和大小配置
    const colors = [
      'text-red-600', 'text-blue-600', 'text-green-600', 'text-purple-600',
      'text-orange-600', 'text-pink-600', 'text-indigo-600', 'text-teal-600'
    ];
    const sizes = ['text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl'];
    
    // 为每个词生成更好的布局
    const wordElements = words.map((word, index) => {
      const text = typeof word === 'string' ? word : word.text || word;
      const color = colors[index % colors.length];
      const size = sizes[Math.min(index % sizes.length, sizes.length - 1)];
      
      // 根据词的重要性调整大小和透明度
      const importance = Math.max(0.3, 1 - (index / words.length));
      const fontSize = Math.max(12, 24 - (index * 2));
      const opacity = Math.max(0.4, importance);
      
      // 生成更合理的随机位置，避免重叠
      const left = 10 + (index * 15) % 70; // 更均匀的分布
      const top = 10 + (index * 20) % 70;  // 避免直线排列
      const rotation = (index % 3 - 1) * 15; // 有限的旋转角度
      
      return `
        <span class="word-item ${color} font-bold hover:scale-110 transition-all duration-200 cursor-pointer"
              style="position: absolute; left: ${left}%; top: ${top}%; transform: rotate(${rotation}deg); 
                     font-size: ${fontSize}px; opacity: ${opacity}; z-index: ${index + 1};"
              title="${text}">
          ${text}
        </span>
      `;
    }).join('');
    
    return `
      <div class="word-cloud relative w-full h-full overflow-hidden">
        <div class="relative w-full h-full p-4">
          ${wordElements}
        </div>
      </div>
    `;
  }

  /**
   * 更新资源气泡数据
   */
  updateResourceBubbles(data) {
    this.resourceData = data || [];
    this.renderResourceBubbles();
  }

  /**
   * 渲染资源气泡
   */
  renderResourceBubbles() {
    const container = document.getElementById(this.sections.resourceBubbles);
    if (!container) return;

    if (!this.resourceData.length) {
      this.showEmptyState(container, '暂无资源数据');
      return;
    }

    const bubblesHTML = this.generateResourceBubblesHTML(this.resourceData);
    container.innerHTML = bubblesHTML;
  }

  /**
   * 生成资源气泡HTML
   */
  generateResourceBubblesHTML(resources) {
    return `
      <div class="resource-bubbles p-4">
        <div class="space-y-3">
          ${resources.map((resource, index) => {
            const bubbleColors = [
              'bg-gradient-to-r from-primary to-secondary',
              'bg-gradient-to-r from-secondary to-accent',
              'bg-gradient-to-r from-accent to-heritage',
              'bg-gradient-to-r from-heritage to-culture'
            ];
            const color = bubbleColors[index % bubbleColors.length];
            
            return `
              <div class="resource-bubble ${color} text-white p-3 rounded-lg shadow-md 
                       hover:shadow-lg transition-all duration-200 cursor-pointer"
                   onclick="previewResource('${resource.id}')">
                <div class="flex items-center space-x-3">
                  <i class="fa ${this.getResourceIcon(resource.type)} text-lg"></i>
                  <div class="flex-1 min-w-0">
                    <h5 class="font-medium truncate">${resource.title}</h5>
                    <p class="text-sm opacity-90 truncate">${resource.description}</p>
                  </div>
                  <i class="fa fa-external-link-alt text-sm opacity-70"></i>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  /**
   * 获取资源图标
   */
  getResourceIcon(type) {
    const iconMap = {
      'image': 'fa-image',
      'video': 'fa-video',
      'document': 'fa-file-alt',
      'audio': 'fa-music',
      'link': 'fa-link',
      'default': 'fa-file'
    };
    return iconMap[type] || iconMap.default;
  }

  /**
   * 更新图片滚动数据
   */
  updateImageScroll(data) {
    this.imageData = data || [];
    this.renderImageScroll();
  }

  /**
   * 渲染图片滚动
   */
  renderImageScroll() {
    const container = document.getElementById(this.sections.imageScroll);
    if (!container) return;

    if (!this.imageData.length) {
      this.showEmptyState(container, '暂无图片数据');
      return;
    }

    const scrollHTML = this.generateImageScrollHTML(this.imageData);
    container.innerHTML = scrollHTML;
  }

  /**
   * 生成图片滚动HTML - 改进显示效果
   */
  generateImageScrollHTML(images) {
    // 复制图片数组以创建无缝滚动效果
    const duplicatedImages = [...images, ...images];
    
    return `
      <div class="image-scroll-container p-4">
        <div class="image-scroll-track">
          ${duplicatedImages.map((image, index) => {
            // 使用正确的资源库路径
            const imageUrl = image.url.startsWith('resources/') ? image.url : `resources/${image.url}`;
            return `
              <div class="image-scroll-item" onclick="previewImage('${imageUrl}', '${image.title}')">
                <img src="${imageUrl}" alt="${image.title}" loading="lazy">
                <div class="image-scroll-overlay">
                  <div class="font-medium">${image.title}</div>
                  <div class="text-xs opacity-90">${image.description}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  /**
   * 渲染环形进度图
   */
  renderRingProgress() {
    const container = document.getElementById(this.sections.ringProgress);
    if (!container) return;

    if (!this.ringData || this.ringData.length === 0) {
      this.showEmptyState(container, '暂无分类数据');
      return;
    }

    container.innerHTML = this.generateRingProgressHTML(this.ringData);
    this.animateRings();
  }

  /**
   * 生成环形进度图HTML
   */
  generateRingProgressHTML(categories) {
    return `
      <div class="p-4">
        <div class="ring-grid" id="ring-grid">
          ${categories.map((category, index) => {
            const progress = (category.count / category.total) * 100;
            return `
              <div class="ring-item" style="--color: ${category.color}; --progress: 0;" data-index="${index}">
                <div class="ring-container">
                  <div class="ring-progress">
                    <div class="ring-content">
                      <div class="ring-icon">
                        <i class="fa ${category.icon}"></i>
                      </div>
                      <div class="ring-count">${category.count}</div>
                      <div class="ring-label">资源</div>
                    </div>
                  </div>
                </div>
                <h4>${category.name}</h4>
                <p>${category.description}</p>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  /**
   * 动画环形进度图
   */
  animateRings() {
    const ringItems = document.querySelectorAll('.ring-item');
    ringItems.forEach((item, index) => {
      setTimeout(() => {
        const targetProgress = (parseInt(item.querySelector('.ring-count').textContent) / 546) * 100;
        
        // 动画到目标进度
        let currentProgress = 0;
        const animate = () => {
          currentProgress += 2;
          if (currentProgress <= targetProgress) {
            item.style.setProperty('--progress', currentProgress.toString());
            requestAnimationFrame(animate);
          } else {
            item.style.setProperty('--progress', targetProgress.toString());
          }
        };
        animate();
      }, index * 200);
    });
  }

  /**
   * 处理环形图点击
   */
  handleRingClick(category) {
    console.log('处理环形图点击:', category);
    this.showRingNotification(category);
  }

  /**
   * 显示环形图通知
   */
  showRingNotification(category) {
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-white/20 backdrop-blur-sm rounded-lg p-4 border border-white/30 shadow-lg z-50 transform translate-x-full transition-transform duration-300';
    notification.innerHTML = `
      <div class="flex items-center">
        <div class="w-8 h-8 rounded-lg flex items-center justify-center mr-3" style="background: ${category.color}">
          <i class="fa ${category.icon} text-white text-sm"></i>
        </div>
        <div>
          <h4 class="text-sm font-bold text-white">${category.name}</h4>
          <p class="text-xs text-white/70">共 ${category.count} 个资源</p>
        </div>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
      notification.style.transform = 'translateX(full)';
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 300);
    }, 3000);
  }

  /**
   * 显示空状态
   */
  showEmptyState(container, message) {
    container.innerHTML = `
      <div class="text-center text-gray-500 py-8">
        <i class="fa fa-inbox text-4xl mb-4 opacity-50"></i>
        <p class="text-lg font-medium">${message}</p>
      </div>
    `;
  }

  /**
   * 显示加载状态
   */
  showLoadingState(container) {
    container.innerHTML = `
      <div class="text-center py-8">
        <div class="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p class="text-primary font-medium">加载中...</p>
      </div>
    `;
  }

  /**
   * 处理断点变化
   */
  handleBreakpointChange(isMobile) {
    // 在移动端时调整布局
    if (isMobile) {
      this.adjustForMobile();
    } else {
      this.adjustForDesktop();
    }
  }

  /**
   * 移动端适配
   */
  adjustForMobile() {
    // 调整移动端布局
    const containers = document.querySelectorAll('.word-cloud, .resource-bubbles, .image-scroll');
    containers.forEach(container => {
      container.classList.add('mobile-layout');
    });
  }

  /**
   * 桌面端适配
   */
  adjustForDesktop() {
    // 恢复桌面端布局
    const containers = document.querySelectorAll('.word-cloud, .resource-bubbles, .image-scroll');
    containers.forEach(container => {
      container.classList.remove('mobile-layout');
    });
  }

  /**
   * 刷新所有区域
   */
  refreshAllSections() {
    this.renderWordCloud();
    this.renderResourceBubbles();
    this.renderImageScroll();
    this.renderRingProgress();
  }

  /**
   * 清空所有数据
   */
  clearAllData() {
    this.wordCloudData = [];
    this.resourceData = [];
    this.imageData = [];
    this.ringData = [];
    this.refreshAllSections();
  }

  /**
   * 获取当前数据状态
   */
  getDataState() {
    return {
      wordCloud: this.wordCloudData.length,
      resources: this.resourceData.length,
      images: this.imageData.length,
      ringProgress: this.ringData.length
    };
  }
}

// 导出侧边栏内容管理器
export default SidebarContentManager; 