/**
 * 侧边栏管理器 - 完全解耦合的侧边栏组件
 * 提供清晰的API和事件系统，便于维护和扩展
 */

class SidebarManager {
  constructor(options = {}) {
    this.options = {
      sidebarId: 'sidebar',
      toggleId: 'sidebar-toggle',
      toggleIconId: 'sidebar-toggle-icon',
      closeId: 'close-sidebar',
      contentId: 'sidebar-content',
      activeClass: 'active',
      width: '400px',
      mobileWidth: '100%',
      breakpoint: 768,
      animationDuration: 500,
      ...options
    };

    this.elements = {};
    this.isActive = false;
    this.isMobile = false;
    this.eventListeners = new Map();
    
    this.init();
  }

  /**
   * 初始化侧边栏管理器
   */
  init() {
    this.getElements();
    this.bindEvents();
    this.setupResponsive();
    this.emit('initialized');
  }

  /**
   * 获取DOM元素
   */
  getElements() {
    this.elements = {
      sidebar: document.getElementById(this.options.sidebarId),
      toggle: document.getElementById(this.options.toggleId),
      toggleIcon: document.getElementById(this.options.toggleIconId),
      close: document.getElementById(this.options.closeId),
      content: document.getElementById(this.options.contentId)
    };

    // 验证必要元素是否存在
    const requiredElements = ['sidebar', 'toggle', 'toggleIcon', 'close'];
    const missingElements = requiredElements.filter(id => !this.elements[id]);
    
    if (missingElements.length > 0) {
      console.error('侧边栏管理器初始化失败，缺少必要元素:', missingElements);
      return false;
    }

    return true;
  }

  /**
   * 绑定事件监听器
   */
  bindEvents() {
    // 切换按钮事件
    this.elements.toggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.toggle();
    });

    // 关闭按钮事件
    this.elements.close.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.close();
    });

    // 点击外部区域关闭（仅在移动端）
    document.addEventListener('click', (e) => {
      if (this.isMobile && this.isActive) {
        if (!this.elements.sidebar.contains(e.target) && 
            !this.elements.toggle.contains(e.target)) {
          this.close();
        }
      }
    });

    // 键盘事件
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isActive) {
        this.close();
      }
    });
  }

  /**
   * 设置响应式处理
   */
  setupResponsive() {
    const handleResize = () => {
      const wasMobile = this.isMobile;
      this.isMobile = window.innerWidth <= this.options.breakpoint;
      
      if (wasMobile !== this.isMobile) {
        this.emit('breakpointChanged', { isMobile: this.isMobile });
      }
      
      if (this.isActive) {
        this.updateWidth();
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // 初始化时调用一次
  }

  /**
   * 更新侧边栏宽度
   */
  updateWidth() {
    if (!this.elements.sidebar) return;
    
    const width = this.isMobile ? this.options.mobileWidth : this.options.width;
    this.elements.sidebar.style.width = width;
  }

  /**
   * 打开侧边栏
   */
  open() {
    if (this.isActive) return;
    
    this.elements.sidebar.classList.add(this.options.activeClass);
    this.elements.toggle.classList.add(this.options.activeClass);
    this.elements.toggleIcon.className = 'fa fa-times text-lg';
    
    this.isActive = true;
    this.updateWidth();
    
    this.emit('opened');
  }

  /**
   * 关闭侧边栏
   */
  close() {
    if (!this.isActive) return;
    
    this.elements.sidebar.classList.remove(this.options.activeClass);
    this.elements.toggle.classList.remove(this.options.activeClass);
    this.elements.toggleIcon.className = 'fa fa-bars text-lg';
    
    this.isActive = false;
    this.updateWidth();
    
    this.emit('closed');
  }

  /**
   * 切换侧边栏状态
   */
  toggle() {
    if (this.isActive) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   * 获取当前状态
   */
  getState() {
    return {
      isActive: this.isActive,
      isMobile: this.isMobile,
      width: this.elements.sidebar?.offsetWidth || 0
    };
  }

  /**
   * 设置内容
   */
  setContent(content) {
    if (this.elements.content) {
      this.elements.content.innerHTML = content;
      this.emit('contentChanged', { content });
    }
  }

  /**
   * 添加内容到指定区域
   */
  addContentToSection(sectionId, content) {
    const section = document.getElementById(sectionId);
    if (section) {
      section.innerHTML = content;
      this.emit('sectionContentChanged', { sectionId, content });
    }
  }

  /**
   * 清空指定区域内容
   */
  clearSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
      section.innerHTML = '';
      this.emit('sectionCleared', { sectionId });
    }
  }

  /**
   * 显示加载状态
   */
  showLoading(sectionId = null) {
    const target = sectionId ? document.getElementById(sectionId) : this.elements.content;
    if (target) {
      target.innerHTML = `
        <div class="flex items-center justify-center h-full">
          <div class="text-center">
            <div class="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p class="text-primary font-medium">加载中...</p>
          </div>
        </div>
      `;
    }
  }

  /**
   * 显示空状态
   */
  showEmpty(sectionId = null, message = '暂无内容') {
    const target = sectionId ? document.getElementById(sectionId) : this.elements.content;
    if (target) {
      target.innerHTML = `
        <div class="flex items-center justify-center h-full">
          <div class="text-center text-gray-500">
            <i class="fa fa-inbox text-4xl mb-4"></i>
            <p class="text-lg font-medium">${message}</p>
          </div>
        </div>
      `;
    }
  }

  /**
   * 事件系统
   */
  on(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.eventListeners.has(event)) {
      const listeners = this.eventListeners.get(event);
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  emit(event, data = {}) {
    if (this.eventListeners.has(event)) {
      this.eventListeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`侧边栏事件处理错误 [${event}]:`, error);
        }
      });
    }
  }

  /**
   * 销毁管理器
   */
  destroy() {
    // 移除事件监听器
    this.elements.toggle?.removeEventListener('click', this.toggle);
    this.elements.close?.removeEventListener('click', this.close);
    
    // 清空事件监听器
    this.eventListeners.clear();
    
    // 重置状态
    this.isActive = false;
    this.elements = {};
    
    this.emit('destroyed');
  }
}

// 导出侧边栏管理器
export default SidebarManager; 