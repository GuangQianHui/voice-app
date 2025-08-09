/**
 * 侧边栏初始化器 - 整合所有侧边栏组件
 * 提供统一的初始化接口，便于维护和扩展
 */

import SidebarManager from './sidebarManager.js';
import SidebarContentManager from './sidebarContentManager.js';
import SidebarStyleManager from './sidebarStyleManager.js';

class SidebarInitializer {
  constructor(options = {}) {
    this.options = {
      // 基础配置
      enabled: true,
      autoInit: true,
      debug: false,
      
      // 管理器配置
      managerOptions: {},
      contentOptions: {},
      styleOptions: {},
      
      // 事件回调
      onInitialized: null,
      onError: null,
      
      ...options
    };

    this.managers = {
      sidebar: null,
      content: null,
      style: null
    };

    this.isInitialized = false;
    this.error = null;

    if (this.options.autoInit) {
      this.init();
    }
  }

  /**
   * 初始化侧边栏系统
   */
  async init() {
    try {
      if (!this.options.enabled) {
        console.log('侧边栏功能已禁用');
        return;
      }

      this.log('开始初始化侧边栏系统...');

      // 1. 初始化侧边栏管理器
      await this.initSidebarManager();

      // 2. 初始化内容管理器
      await this.initContentManager();

      // 3. 初始化样式管理器
      await this.initStyleManager();

      // 4. 设置全局事件监听
      this.setupGlobalEventListeners();

      // 5. 标记初始化完成
      this.isInitialized = true;
      this.error = null;

      this.log('侧边栏系统初始化完成');

      // 触发初始化完成回调
      if (this.options.onInitialized) {
        this.options.onInitialized(this);
      }

    } catch (error) {
      this.error = error;
      this.log('侧边栏系统初始化失败:', error);
      
      if (this.options.onError) {
        this.options.onError(error);
      }
    }
  }

  /**
   * 初始化侧边栏管理器
   */
  async initSidebarManager() {
    this.log('初始化侧边栏管理器...');
    
    this.managers.sidebar = new SidebarManager(this.options.managerOptions);
    
    // 等待DOM元素准备就绪
    await this.waitForElements();
    
    this.log('侧边栏管理器初始化完成');
  }

  /**
   * 初始化内容管理器
   */
  async initContentManager() {
    this.log('初始化内容管理器...');
    
    if (!this.managers.sidebar) {
      throw new Error('侧边栏管理器未初始化');
    }
    
    this.managers.content = new SidebarContentManager(this.managers.sidebar);
    
    this.log('内容管理器初始化完成');
  }

  /**
   * 初始化样式管理器
   */
  async initStyleManager() {
    this.log('初始化样式管理器...');
    
    if (!this.managers.sidebar) {
      throw new Error('侧边栏管理器未初始化');
    }
    
    this.managers.style = new SidebarStyleManager(this.managers.sidebar);
    
    this.log('样式管理器初始化完成');
  }

  /**
   * 等待DOM元素准备就绪
   */
  async waitForElements() {
    const requiredElements = [
      'sidebar',
      'sidebar-toggle',
      'sidebar-toggle-icon',
      'close-sidebar',
      'sidebar-content'
    ];

    const maxAttempts = 50; // 最多等待5秒
    let attempts = 0;

    while (attempts < maxAttempts) {
      const missingElements = requiredElements.filter(id => !document.getElementById(id));
      
      if (missingElements.length === 0) {
        this.log('所有必要元素已准备就绪');
        return;
      }

      this.log(`等待元素准备就绪... 缺少: ${missingElements.join(', ')}`);
      
      await new Promise(resolve => setTimeout(resolve, 100));
      attempts++;
    }

    throw new Error(`等待元素超时，缺少元素: ${requiredElements.filter(id => !document.getElementById(id)).join(', ')}`);
  }

  /**
   * 设置全局事件监听器
   */
  setupGlobalEventListeners() {
    // 监听页面可见性变化
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.refreshSidebar();
      }
    });

    // 监听窗口大小变化
    window.addEventListener('resize', () => {
      this.handleResize();
    });

    // 监听键盘事件
    document.addEventListener('keydown', (e) => {
      this.handleKeyboard(e);
    });

    // 监听自定义事件
    this.setupCustomEventListeners();
  }

  /**
   * 设置自定义事件监听器
   */
  setupCustomEventListeners() {
    // 监听AI资源更新事件
    document.addEventListener('ai-resources-updated', (e) => {
      this.handleAIResourcesUpdate(e.detail);
    });

    // 监听知识库更新事件
    document.addEventListener('knowledge-base-updated', (e) => {
      this.handleKnowledgeBaseUpdate(e.detail);
    });

    // 监听主题切换事件
    document.addEventListener('theme-changed', (e) => {
      this.handleThemeChange(e.detail);
    });
  }

  /**
   * 处理AI资源更新
   */
  handleAIResourcesUpdate(data) {
    if (this.managers.content) {
      this.managers.content.updateResourceBubbles(data.resources);
      this.managers.content.updateImageScroll(data.images);
    }
  }

  /**
   * 处理知识库更新
   */
  handleKnowledgeBaseUpdate(data) {
    if (this.managers.content) {
      this.managers.content.updateWordCloud(data.keywords);
    }
  }

  /**
   * 处理主题切换
   */
  handleThemeChange(data) {
    if (this.managers.style) {
      this.managers.style.applyTheme(data.theme);
    }
  }

  /**
   * 处理窗口大小变化
   */
  handleResize() {
    // 延迟处理，避免频繁触发
    clearTimeout(this.resizeTimeout);
    this.resizeTimeout = setTimeout(() => {
      this.refreshSidebar();
    }, 100);
  }

  /**
   * 处理键盘事件
   */
  handleKeyboard(e) {
    // Ctrl/Cmd + B 切换侧边栏
    if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
      e.preventDefault();
      this.toggleSidebar();
    }
  }

  /**
   * 刷新侧边栏
   */
  refreshSidebar() {
    if (this.managers.content) {
      this.managers.content.refreshAllSections();
    }
  }

  /**
   * 切换侧边栏
   */
  toggleSidebar() {
    if (this.managers.sidebar) {
      this.managers.sidebar.toggle();
    }
  }

  /**
   * 打开侧边栏
   */
  openSidebar() {
    if (this.managers.sidebar) {
      this.managers.sidebar.open();
    }
  }

  /**
   * 关闭侧边栏
   */
  closeSidebar() {
    if (this.managers.sidebar) {
      this.managers.sidebar.close();
    }
  }

  /**
   * 获取侧边栏状态
   */
  getSidebarState() {
    if (this.managers.sidebar) {
      return this.managers.sidebar.getState();
    }
    return null;
  }

  /**
   * 获取内容状态
   */
  getContentState() {
    if (this.managers.content) {
      return this.managers.content.getDataState();
    }
    return null;
  }

  /**
   * 获取样式状态
   */
  getStyleState() {
    if (this.managers.style) {
      return {
        theme: this.managers.style.getCurrentTheme(),
        animationEnabled: this.managers.style.animationEnabled
      };
    }
    return null;
  }

  /**
   * 更新词云数据
   */
  updateWordCloud(data) {
    if (this.managers.content) {
      this.managers.content.updateWordCloud(data);
    }
  }

  /**
   * 更新资源气泡数据
   */
  updateResourceBubbles(data) {
    if (this.managers.content) {
      this.managers.content.updateResourceBubbles(data);
    }
  }

  /**
   * 更新图片滚动数据
   */
  updateImageScroll(data) {
    if (this.managers.content) {
      this.managers.content.updateImageScroll(data);
    }
  }

  /**
   * 应用主题
   */
  applyTheme(themeName) {
    if (this.managers.style) {
      this.managers.style.applyTheme(themeName);
    }
  }

  /**
   * 设置动画开关
   */
  setAnimationEnabled(enabled) {
    if (this.managers.style) {
      this.managers.style.setAnimationEnabled(enabled);
    }
  }

  /**
   * 显示加载状态
   */
  showLoading(sectionId = null) {
    if (this.managers.content) {
      const container = sectionId ? document.getElementById(sectionId) : this.managers.sidebar.elements.content;
      if (this.managers.style) {
        this.managers.style.addLoadingAnimation(container);
      }
    }
  }

  /**
   * 显示错误状态
   */
  showError(message, sectionId = null) {
    if (this.managers.style) {
      const container = sectionId ? document.getElementById(sectionId) : this.managers.sidebar.elements.content;
      this.managers.style.showError(container, message);
    }
  }

  /**
   * 清空所有数据
   */
  clearAllData() {
    if (this.managers.content) {
      this.managers.content.clearAllData();
    }
  }

  /**
   * 获取管理器实例
   */
  getManager(type) {
    return this.managers[type] || null;
  }

  /**
   * 检查是否已初始化
   */
  isReady() {
    return this.isInitialized && !this.error;
  }

  /**
   * 获取错误信息
   */
  getError() {
    return this.error;
  }

  /**
   * 重新初始化
   */
  async reinit() {
    this.destroy();
    await this.init();
  }

  /**
   * 销毁侧边栏系统
   */
  destroy() {
    this.log('销毁侧边栏系统...');

    // 销毁各个管理器
    Object.values(this.managers).forEach(manager => {
      if (manager && typeof manager.destroy === 'function') {
        manager.destroy();
      }
    });

    // 清理定时器
    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout);
    }

    // 重置状态
    this.managers = {
      sidebar: null,
      content: null,
      style: null
    };
    this.isInitialized = false;
    this.error = null;

    this.log('侧边栏系统已销毁');
  }

  /**
   * 日志输出
   */
  log(...args) {
    if (this.options.debug) {
      console.log('[SidebarInitializer]', ...args);
    }
  }

  /**
   * 错误输出
   */
  error(...args) {
    console.error('[SidebarInitializer]', ...args);
  }
}

// 创建全局实例
let globalSidebarInitializer = null;

/**
 * 初始化全局侧边栏
 */
export function initGlobalSidebar(options = {}) {
  if (globalSidebarInitializer) {
    globalSidebarInitializer.destroy();
  }
  
  globalSidebarInitializer = new SidebarInitializer(options);
  return globalSidebarInitializer;
}

/**
 * 获取全局侧边栏实例
 */
export function getGlobalSidebar() {
  return globalSidebarInitializer;
}

/**
 * 销毁全局侧边栏
 */
export function destroyGlobalSidebar() {
  if (globalSidebarInitializer) {
    globalSidebarInitializer.destroy();
    globalSidebarInitializer = null;
  }
}

// 导出主类
export default SidebarInitializer; 