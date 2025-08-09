/**
 * 侧边栏样式管理器 - 专门处理样式、主题、动画等视觉效果
 * 提供主题切换、动画控制、样式优化等功能
 */

class SidebarStyleManager {
  constructor(sidebarManager) {
    this.sidebarManager = sidebarManager;
    this.currentTheme = 'default';
    this.animationEnabled = true;
    this.customStyles = new Map();
    
    this.themes = {
      default: {
        primary: '#DC143C',
        secondary: '#FF6B6B',
        accent: '#FF8E8E',
        background: '#FFFFFF',
        text: '#2F2F2F',
        border: '#DC143C'
      },
      warm: {
        primary: '#FF6B35',
        secondary: '#FF8E53',
        accent: '#FFA07A',
        background: '#FFF8DC',
        text: '#8B4513',
        border: '#FF6B35'
      },
      cool: {
        primary: '#4A90E2',
        secondary: '#6BA3E8',
        accent: '#8BB8ED',
        background: '#F0F8FF',
        text: '#2C3E50',
        border: '#4A90E2'
      },
      heritage: {
        primary: '#8B4513',
        secondary: '#A0522D',
        accent: '#CD853F',
        background: '#F5F5DC',
        text: '#2F2F2F',
        border: '#8B4513'
      }
    };
    
    this.init();
  }

  /**
   * 初始化样式管理器
   */
  init() {
    this.setupEventListeners();
    this.applyTheme(this.currentTheme);
    this.setupAnimations();
  }

  /**
   * 设置事件监听器
   */
  setupEventListeners() {
    // 监听侧边栏状态变化
    this.sidebarManager.on('opened', () => {
      this.animateOpen();
    });

    this.sidebarManager.on('closed', () => {
      this.animateClose();
    });

    // 监听断点变化
    this.sidebarManager.on('breakpointChanged', ({ isMobile }) => {
      this.adjustStylesForDevice(isMobile);
    });
  }

  /**
   * 应用主题
   */
  applyTheme(themeName) {
    const theme = this.themes[themeName];
    if (!theme) {
      console.error('主题不存在:', themeName);
      return;
    }

    this.currentTheme = themeName;
    this.updateCSSVariables(theme);
    this.emit('themeChanged', { theme: themeName });
  }

  /**
   * 更新CSS变量
   */
  updateCSSVariables(theme) {
    const root = document.documentElement;
    
    Object.entries(theme).forEach(([key, value]) => {
      root.style.setProperty(`--sidebar-${key}`, value);
    });
  }

  /**
   * 设置动画
   */
  setupAnimations() {
    this.addCustomStyles(`
      .sidebar-transition {
        transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
      }
      
      .sidebar-fade-in {
        animation: sidebarFadeIn 0.3s ease-out;
      }
      
      .sidebar-slide-in {
        animation: sidebarSlideIn 0.5s ease-out;
      }
      
      .sidebar-bounce {
        animation: sidebarBounce 0.6s ease-out;
      }
      
      @keyframes sidebarFadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      
      @keyframes sidebarSlideIn {
        from { 
          transform: translateX(100%);
          opacity: 0;
        }
        to { 
          transform: translateX(0);
          opacity: 1;
        }
      }
      
      @keyframes sidebarBounce {
        0% { transform: scale(0.8); opacity: 0; }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); opacity: 1; }
      }
      
      .sidebar-content-enter {
        animation: contentEnter 0.4s ease-out;
      }
      
      @keyframes contentEnter {
        from { 
          transform: translateY(20px);
          opacity: 0;
        }
        to { 
          transform: translateY(0);
          opacity: 1;
        }
      }
    `);
  }

  /**
   * 添加自定义样式
   */
  addCustomStyles(css) {
    const styleId = `sidebar-custom-${Date.now()}`;
    const styleElement = document.createElement('style');
    styleElement.id = styleId;
    styleElement.textContent = css;
    document.head.appendChild(styleElement);
    
    this.customStyles.set(styleId, styleElement);
  }

  /**
   * 移除自定义样式
   */
  removeCustomStyles(styleId) {
    const styleElement = this.customStyles.get(styleId);
    if (styleElement) {
      styleElement.remove();
      this.customStyles.delete(styleId);
    }
  }

  /**
   * 清除所有自定义样式
   */
  clearCustomStyles() {
    this.customStyles.forEach((styleElement) => {
      styleElement.remove();
    });
    this.customStyles.clear();
  }

  /**
   * 打开动画
   */
  animateOpen() {
    if (!this.animationEnabled) return;

    const sidebar = this.sidebarManager.elements.sidebar;
    const content = this.sidebarManager.elements.content;
    
    if (sidebar) {
      sidebar.classList.add('sidebar-slide-in');
      
      // 内容延迟进入动画
      setTimeout(() => {
        if (content) {
          content.classList.add('sidebar-content-enter');
        }
      }, 200);
    }
  }

  /**
   * 关闭动画
   */
  animateClose() {
    if (!this.animationEnabled) return;

    const sidebar = this.sidebarManager.elements.sidebar;
    const content = this.sidebarManager.elements.content;
    
    if (content) {
      content.classList.remove('sidebar-content-enter');
    }
    
    if (sidebar) {
      sidebar.classList.remove('sidebar-slide-in');
    }
  }

  /**
   * 根据设备调整样式
   */
  adjustStylesForDevice(isMobile) {
    const sidebar = this.sidebarManager.elements.sidebar;
    
    if (isMobile) {
      sidebar?.classList.add('mobile-sidebar');
      this.addMobileStyles();
    } else {
      sidebar?.classList.remove('mobile-sidebar');
      this.removeMobileStyles();
    }
  }

  /**
   * 添加移动端样式
   */
  addMobileStyles() {
    this.addCustomStyles(`
      .mobile-sidebar {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        height: 100vh !important;
        z-index: 50 !important;
        width: 100% !important;
      }
      
      .mobile-sidebar .sidebar-content {
        padding: 1rem;
      }
      
      .mobile-sidebar .word-cloud,
      .mobile-sidebar .resource-bubbles,
      .mobile-sidebar .image-scroll {
        height: auto !important;
        min-height: 200px;
      }
    `);
  }

  /**
   * 移除移动端样式
   */
  removeMobileStyles() {
    // 移除移动端特定的样式
    const mobileStyles = document.querySelectorAll('style[id^="sidebar-custom-"]');
    mobileStyles.forEach(style => {
      if (style.textContent.includes('mobile-sidebar')) {
        style.remove();
      }
    });
  }

  /**
   * 设置动画开关
   */
  setAnimationEnabled(enabled) {
    this.animationEnabled = enabled;
    
    if (!enabled) {
      // 禁用动画时移除所有动画类
      const sidebar = this.sidebarManager.elements.sidebar;
      const content = this.sidebarManager.elements.content;
      
      sidebar?.classList.remove('sidebar-slide-in', 'sidebar-fade-in', 'sidebar-bounce');
      content?.classList.remove('sidebar-content-enter');
    }
  }

  /**
   * 添加悬停效果
   */
  addHoverEffects() {
    this.addCustomStyles(`
      .sidebar-item {
        transition: all 0.2s ease;
      }
      
      .sidebar-item:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }
      
      .sidebar-button {
        transition: all 0.2s ease;
      }
      
      .sidebar-button:hover {
        transform: scale(1.05);
      }
      
      .sidebar-button:active {
        transform: scale(0.95);
      }
    `);
  }

  /**
   * 添加加载动画
   */
  addLoadingAnimation(container) {
    if (!container) return;
    
    container.innerHTML = `
      <div class="sidebar-loading">
        <div class="loading-spinner"></div>
        <p class="loading-text">加载中...</p>
      </div>
    `;
    
    this.addCustomStyles(`
      .sidebar-loading {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        padding: 2rem;
      }
      
      .loading-spinner {
        width: 40px;
        height: 40px;
        border: 4px solid var(--sidebar-primary);
        border-top: 4px solid transparent;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-bottom: 1rem;
      }
      
      .loading-text {
        color: var(--sidebar-primary);
        font-weight: 500;
      }
      
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `);
  }

  /**
   * 添加错误状态样式
   */
  addErrorStyles() {
    this.addCustomStyles(`
      .sidebar-error {
        background: linear-gradient(135deg, #ff6b6b, #ff8e8e);
        color: white;
        padding: 1rem;
        border-radius: 8px;
        margin: 1rem;
        text-align: center;
      }
      
      .sidebar-error .error-icon {
        font-size: 2rem;
        margin-bottom: 0.5rem;
      }
      
      .sidebar-error .error-message {
        font-weight: 500;
      }
    `);
  }

  /**
   * 显示错误状态
   */
  showError(container, message) {
    if (!container) return;
    
    container.innerHTML = `
      <div class="sidebar-error">
        <div class="error-icon">
          <i class="fa fa-exclamation-triangle"></i>
        </div>
        <div class="error-message">${message}</div>
      </div>
    `;
  }

  /**
   * 获取当前主题
   */
  getCurrentTheme() {
    return this.currentTheme;
  }

  /**
   * 获取可用主题列表
   */
  getAvailableThemes() {
    return Object.keys(this.themes);
  }

  /**
   * 获取主题配置
   */
  getThemeConfig(themeName) {
    return this.themes[themeName] || null;
  }

  /**
   * 添加新主题
   */
  addTheme(name, config) {
    this.themes[name] = config;
  }

  /**
   * 移除主题
   */
  removeTheme(name) {
    if (name !== 'default') {
      delete this.themes[name];
    }
  }

  /**
   * 事件系统
   */
  emit(event, data = {}) {
    // 触发自定义事件
    const customEvent = new CustomEvent(`sidebar-style-${event}`, {
      detail: data,
      bubbles: true
    });
    document.dispatchEvent(customEvent);
  }

  /**
   * 销毁样式管理器
   */
  destroy() {
    this.clearCustomStyles();
    this.removeMobileStyles();
    
    // 移除所有自定义样式
    this.customStyles.forEach((styleElement) => {
      styleElement.remove();
    });
    
    this.customStyles.clear();
  }
}

// 导出侧边栏样式管理器
export default SidebarStyleManager; 