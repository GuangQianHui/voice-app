/**
 * AI知识库展示模块
 * 包含词云图跳动效果和图片循环滚动效果
 */

class KnowledgeDisplay {
  constructor() {
    this.imageGalleryContainer = document.getElementById('image-gallery-container');
    this.videoGalleryContainer = document.getElementById('video-gallery-container');
    this.imageScrollContainer = document.getElementById('image-scroll-container');
    this.mediaPanel = document.getElementById('media-panel');
    this.closeMediaPanel = document.getElementById('close-media-panel');
    
    this.imageData = [];
    this.videoData = [];
    this.imageScrollTrack = null;
    
    this.init();
  }

  init() {
    this.loadKnowledgeData();
    this.setupEventListeners();
    this.startAnimations();
    
    // 监听窗口大小变化
    window.addEventListener('resize', () => {
      this.handleResize();
    });
  }

  handleResize() {
    // 延迟重新渲染，避免频繁更新
    clearTimeout(this.resizeTimeout);
    this.resizeTimeout = setTimeout(() => {
      this.renderImageGallery();
      this.renderVideoGallery();
    }, 300);
  }

  setupEventListeners() {
    // 关闭媒体面板
    if (this.closeMediaPanel) {
      this.closeMediaPanel.addEventListener('click', () => {
        this.hideMediaPanel();
      });
    }

    // 点击图片滚动区域
    if (this.imageScrollContainer) {
      this.imageScrollContainer.addEventListener('click', (e) => {
        if (e.target.closest('.image-scroll-item')) {
          this.handleImageClick(e.target.closest('.image-scroll-item'));
        }
      });
    }
  }

  async loadKnowledgeData() {
    try {
      // 加载知识库数据
      const response = await fetch('resources/knowledge/traditionalFoods/data.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      
      // 提取图片数据
      this.imageData = this.extractImageData(data);
      
      // 加载实际资源文件
      await this.loadResourceFiles();
      
      // 初始化显示
      this.renderImageGallery();
      this.renderVideoGallery();
      this.renderImageScroll();
      
    } catch (error) {
      console.error('加载知识库数据失败:', error);
      this.loadDefaultData();
    }
  }

  async loadResourceFiles() {
    try {
      // 加载图片资源
      const imageFiles = await this.loadImageFiles();
      this.imageData = [...this.imageData, ...imageFiles];
      
      // 加载视频资源
      const videoFiles = await this.loadVideoFiles();
      this.videoData = videoFiles;
      
    } catch (error) {
      console.error('加载资源文件失败:', error);
    }
  }

  async loadImageFiles() {
    // 模拟从服务器获取图片文件列表
    // 在实际应用中，这里应该是一个API调用
    const imageFiles = [
      { url: 'resources/images/2025-08-05T18-49-52__________.jpg', title: '传统美食', category: 'food' },
      { url: 'resources/images/2025-08-05T16-39-53_____________.jpg', title: '北京烤鸭', category: 'food' },
      { url: 'resources/images/2025-08-05T16-39-38_____________.jpg', title: '宫廷菜系', category: 'food' },
      { url: 'resources/images/2025-08-05T16-39-01_____________.jpg', title: '传统工艺', category: 'craft' },
      { url: 'resources/images/2025-08-05T16-37-37_____________.jpg', title: '文化传承', category: 'culture' },
      { url: 'resources/images/2025-08-05T16-28-48_______.jpg', title: '艺术展示', category: 'art' },
      { url: 'resources/images/2025-08-05T16-28-31_______.webp', title: '工艺制作', category: 'craft' },
      { url: 'resources/images/2025-08-05T16-19-55_____________.jpg', title: '传统戏曲', category: 'opera' },
      { url: 'resources/images/2025-08-05T16-15-10_______.jpg', title: '文化展示', category: 'culture' },
      { url: 'resources/images/2025-08-05T16-14-43_____________.jpg', title: '美食文化', category: 'food' },
      { url: 'resources/images/2025-08-05T15-45-20_______.jpg', title: '传统工艺', category: 'craft' },
      { url: 'resources/images/2025-08-05T15-43-21_______.png', title: '艺术传承', category: 'art' },
      { url: 'resources/images/2025-08-05T15-39-22__________.jpg', title: '文化工艺', category: 'culture' },
      { url: 'resources/images/2025-08-05T12-34-10_______.jpg', title: '传统展示', category: 'culture' },
      { url: 'resources/images/2025-08-05T12-33-16_______.jpg', title: '文化传承', category: 'culture' },
      { url: 'resources/images/2025-08-04T01-59-29_____________.jpg', title: '工艺制作', category: 'craft' },
      { url: 'resources/images/2025-08-04T01-42-09__________.png', title: '艺术展示', category: 'art' },
      { url: 'resources/images/2025-08-04T00-42-51__________.jpg', title: '回锅肉', category: 'food' },
      { url: 'resources/images/2025-08-04T00-40-55_____________.jpg', title: '宫保鸡丁', category: 'food' },
      { url: 'resources/images/2025-08-04T00-39-05_____________.jpg', title: '传统美食', category: 'food' },
      { url: 'resources/images/2025-08-04T00-26-43__________.jpg', title: '文化展示', category: 'culture' },
      { url: 'resources/images/2025-08-04T00-25-45__________.png', title: '艺术传承', category: 'art' },
      { url: 'resources/images/2025-08-03T23-45-18_______.jpg', title: '传统工艺', category: 'craft' },
      { url: 'resources/images/2025-08-03T22-01-08_______.png', title: '文化展示', category: 'culture' },
      { url: 'resources/images/2025-08-03T22-00-49_______.jpg', title: '传统艺术', category: 'art' },
      { url: 'resources/images/2025-08-03T21-56-37_______.jpg', title: '工艺制作', category: 'craft' },
      { url: 'resources/images/2025-08-03T21-55-22_______.jpg', title: '文化传承', category: 'culture' },
      { url: 'resources/images/2025-08-03T21-55-09_______.webp', title: '艺术展示', category: 'art' },
      { url: 'resources/images/2025-08-03T21-54-43_______.webp', title: '传统工艺', category: 'craft' },
      { url: 'resources/images/2025-08-03T21-54-30_______.jpg', title: '文化展示', category: 'culture' },
      { url: 'resources/images/2025-08-03T21-48-59__________.jpg', title: '艺术传承', category: 'art' },
      { url: 'resources/images/2025-08-03T21-48-44________________.jpg', title: '传统展示', category: 'culture' },
      { url: 'resources/images/2025-08-03T21-48-32_______.jpg', title: '文化工艺', category: 'culture' },
      { url: 'resources/images/2025-08-03T21-38-08__________.jpg', title: '回锅肉', category: 'food' },
      { url: 'resources/images/2025-08-03T21-37-19__________.jpg', title: '白切鸡', category: 'food' },
      { url: 'resources/images/2025-08-03T21-37-02__________.jpg', title: '佛跳墙', category: 'food' },
      { url: 'resources/images/2025-08-03T21-36-28_____________.jpg', title: '宫保鸡丁', category: 'food' },
      { url: 'resources/images/2025-08-03T21-32-46__________.png', title: '东坡肉', category: 'food' },
      { url: 'resources/images/2025-08-03T21-25-43_______.jpg', title: '京剧艺术', category: 'opera' },
      { url: 'resources/images/2025-08-03T21-22-29_____________.jpg', title: '麻婆豆腐', category: 'food' },
      { url: 'resources/images/2025-08-03T21-04-18_____________.jpeg', title: '传统美食', category: 'food' },
      { url: 'resources/images/2025-08-03T21-03-23_____________.jpg', title: '北京烤鸭', category: 'food' },
      { url: 'resources/images/2025-08-03T20-19-22_____________.jpg', title: '西湖醋鱼', category: 'food' }
    ];
    
    return imageFiles;
  }

  async loadVideoFiles() {
    // 模拟从服务器获取视频文件列表
    const videoFiles = [
      { url: 'resources/videos/2025-08-05T18-58-03__________.mp4', title: '蛋黄酥制作', category: 'food' },
      { url: 'resources/videos/2025-08-05T18-46-34_____________.mp4', title: '传统工艺展示', category: 'craft' },
      { url: 'resources/videos/2025-08-05T16-42-27___________________.mp4', title: '文化传承', category: 'culture' },
      { url: 'resources/videos/2025-08-05T16-39-01_________________________.mp4', title: '传统美食制作', category: 'food' },
      { url: 'resources/videos/2025-08-05T16-37-37_________________________.mp4', title: '工艺制作过程', category: 'craft' },
      { url: 'resources/videos/2025-08-05T16-19-56_________________________.mp4', title: '文化展示', category: 'culture' },
      { url: 'resources/videos/2025-08-04T01-59-29_________________________.mp4', title: '传统艺术', category: 'art' },
      { url: 'resources/videos/2025-08-04T01-42-16______________________.mp4', title: '戏曲表演', category: 'opera' },
      { url: 'resources/videos/2025-08-03T21-22-29__________.mp4', title: '传统美食', category: 'food' }
    ];
    
    return videoFiles;
  }



  extractImageData(data) {
    const images = [];
    const resources = data.resources || {};
    
    for (const resourceId in resources) {
      const resource = resources[resourceId];
      if (resource.media && Array.isArray(resource.media)) {
        resource.media.forEach(media => {
          if (media.type === 'image' && media.url) {
            // 确保路径正确
            let imageUrl = media.url;
            if (imageUrl.startsWith('/')) {
              imageUrl = imageUrl.substring(1);
            }
            
            images.push({
              url: imageUrl,
              title: resource.title || resourceId,
              category: resource.type || 'food'
            });
          }
        });
      }
    }
    
    return images;
  }

  loadDefaultData() {
    // 默认图片数据 - 使用正确的路径
    this.imageData = [
      { url: 'resources/images/2025-08-03T21-03-23_____________.jpg', title: '北京烤鸭', category: 'food' },
      { url: 'resources/images/2025-08-03T21-22-29_____________.jpg', title: '麻婆豆腐', category: 'food' },
      { url: 'resources/images/2025-08-03T20-19-22_____________.jpg', title: '西湖醋鱼', category: 'food' },
      { url: 'resources/images/2025-08-03T21-36-28_____________.jpg', title: '宫保鸡丁', category: 'food' },
      { url: 'resources/images/2025-08-03T21-32-46__________.png', title: '东坡肉', category: 'food' },
      { url: 'resources/images/2025-08-03T21-37-02__________.jpg', title: '佛跳墙', category: 'food' },
      { url: 'resources/images/2025-08-03T21-37-19__________.jpg', title: '白切鸡', category: 'food' },
      { url: 'resources/images/2025-08-03T21-38-08__________.jpg', title: '回锅肉', category: 'food' },
      { url: 'resources/images/2025-08-03T21-48-32_______.jpg', title: '传统美食', category: 'food' },
      { url: 'resources/images/2025-08-03T21-48-44________________.jpg', title: '文化传承', category: 'food' },
      { url: 'resources/images/2025-08-03T21-48-59__________.jpg', title: '工艺展示', category: 'food' },
      { url: 'resources/images/2025-08-03T21-54-30_______.jpg', title: '传统工艺', category: 'food' },
      { url: 'resources/images/2025-08-03T21-55-09_______.webp', title: '文化展示', category: 'food' },
      { url: 'resources/images/2025-08-03T21-55-22_______.jpg', title: '艺术传承', category: 'food' },
      { url: 'resources/images/2025-08-03T21-56-37_______.jpg', title: '传统艺术', category: 'food' },
      { url: 'resources/images/2025-08-03T22-00-49_______.jpg', title: '文化工艺', category: 'food' },
      { url: 'resources/images/2025-08-03T22-01-08_______.png', title: '传统展示', category: 'food' }
    ];

    this.renderImageGallery();
    this.renderVideoGallery();
    this.renderImageScroll();
  }

  renderImageGallery() {
    if (!this.imageGalleryContainer) return;
    
    // 确保容器有正确的尺寸
    if (this.imageGalleryContainer.offsetWidth === 0 || this.imageGalleryContainer.offsetHeight === 0) {
      setTimeout(() => this.renderImageGallery(), 100);
      return;
    }
    
    this.imageGalleryContainer.innerHTML = '';
    
    // 限制显示的图片数量，适应侧边栏空间
    const maxImages = Math.min(this.imageData.length, 6);
    const displayData = this.imageData.slice(0, maxImages);
    
    if (displayData.length === 0) {
      this.imageGalleryContainer.innerHTML = `
        <div class="text-center text-inkLight py-4">
          <i class="fa fa-images text-2xl mb-2 text-primary opacity-50"></i>
          <p class="text-sm font-medium">暂无图片</p>
          <p class="text-xs mt-1 text-gray-500">图片资源将在此展示</p>
        </div>
      `;
      return;
    }
    
    // 创建图片网格
    const gridContainer = document.createElement('div');
    gridContainer.className = 'grid grid-cols-3 gap-1 p-2 h-full';
    
    displayData.forEach((image, index) => {
      const imageItem = document.createElement('div');
      imageItem.className = 'relative group cursor-pointer overflow-hidden rounded';
      
      const img = document.createElement('img');
      img.src = image.url;
      img.alt = image.title;
      img.className = 'w-full h-full object-cover transition-transform duration-300 group-hover:scale-110';
      img.loading = 'lazy';
      
      // 添加悬停效果
      const overlay = document.createElement('div');
      overlay.className = 'absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center';
      overlay.innerHTML = '<i class="fa fa-eye text-white opacity-0 group-hover:opacity-100 transition-opacity"></i>';
      
      imageItem.appendChild(img);
      imageItem.appendChild(overlay);
      
      // 点击事件
      imageItem.addEventListener('click', () => {
        this.handleImageClick(imageItem, image);
      });
      
      gridContainer.appendChild(imageItem);
    });
    
    this.imageGalleryContainer.appendChild(gridContainer);
  }

  renderVideoGallery() {
    if (!this.videoGalleryContainer) return;
    
    // 确保容器有正确的尺寸
    if (this.videoGalleryContainer.offsetWidth === 0 || this.videoGalleryContainer.offsetHeight === 0) {
      setTimeout(() => this.renderVideoGallery(), 100);
      return;
    }
    
    this.videoGalleryContainer.innerHTML = '';
    
    // 使用专门的视频数据
    const videoData = this.videoData || [];
    const maxVideos = Math.min(videoData.length, 4);
    const displayData = videoData.slice(0, maxVideos);
    
    if (displayData.length === 0) {
      this.videoGalleryContainer.innerHTML = `
        <div class="text-center text-inkLight py-4">
          <i class="fa fa-video text-2xl mb-2 text-primary opacity-50"></i>
          <p class="text-sm font-medium">暂无视频</p>
          <p class="text-xs mt-1 text-gray-500">视频资源将在此展示</p>
        </div>
      `;
      return;
    }
    
    // 创建视频网格
    const gridContainer = document.createElement('div');
    gridContainer.className = 'grid grid-cols-2 gap-2 p-2 h-full';
    
    displayData.forEach((video, index) => {
      const videoItem = document.createElement('div');
      videoItem.className = 'relative group cursor-pointer overflow-hidden rounded';
      
      const videoElement = document.createElement('video');
      videoElement.src = video.url;
      videoElement.className = 'w-full h-full object-cover transition-transform duration-300 group-hover:scale-110';
      videoElement.muted = true;
      videoElement.loop = true;
      
      // 添加悬停效果
      const overlay = document.createElement('div');
      overlay.className = 'absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center';
      overlay.innerHTML = '<i class="fa fa-play text-white opacity-0 group-hover:opacity-100 transition-opacity"></i>';
      
      videoItem.appendChild(videoElement);
      videoItem.appendChild(overlay);
      
      // 点击事件
      videoItem.addEventListener('click', () => {
        this.handleVideoClick(videoItem, video);
      });
      
      gridContainer.appendChild(videoItem);
    });
    
    this.videoGalleryContainer.appendChild(gridContainer);
  }

  renderImageScroll() {
    if (!this.imageScrollContainer) return;
    
    this.imageScrollContainer.innerHTML = '';
    
    // 创建滚动轨道
    this.imageScrollTrack = document.createElement('div');
    this.imageScrollTrack.className = 'image-scroll-track';
    
    // 添加图片（重复两次以实现无缝滚动）
    const images = [...this.imageData, ...this.imageData];
    
    images.forEach((image, index) => {
      const imageItem = document.createElement('div');
      imageItem.className = 'image-scroll-item';
      imageItem.innerHTML = `
        <img src="${image.url}" alt="${image.title}" loading="lazy">
        <div class="image-scroll-overlay">${image.title}</div>
      `;
      
      // 添加点击事件
      imageItem.addEventListener('click', () => {
        this.handleImageClick(imageItem);
      });
      
      this.imageScrollTrack.appendChild(imageItem);
    });
    
    this.imageScrollContainer.appendChild(this.imageScrollTrack);
  }



  handleImageClick(imageItem, imageData) {
    if (imageData) {
      console.log('点击了图片:', imageData.title);
      this.showImagePreview(imageData.url, imageData.title);
    } else {
      const img = imageItem.querySelector('img');
      const title = imageItem.querySelector('.image-scroll-overlay')?.textContent || '图片';
      
      console.log('点击了图片:', title);
      this.showImagePreview(img.src, title);
    }
  }

  handleVideoClick(videoItem, videoData) {
    console.log('点击了视频:', videoData.title);
    this.showVideoPreview(videoData.url, videoData.title);
  }

  showImagePreview(imageUrl, title) {
    // 创建预览模态框
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-lg p-4 max-w-2xl max-h-2xl overflow-auto">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold text-primary">${title}</h3>
          <button class="text-gray-500 hover:text-gray-700">
            <i class="fa fa-times text-xl"></i>
          </button>
        </div>
        <div class="flex justify-center">
          <img src="${imageUrl}" alt="${title}" class="max-w-full max-h-96 object-contain rounded-lg">
        </div>
      </div>
    `;

    // 点击背景关闭
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });

    // 点击关闭按钮
    const closeBtn = modal.querySelector('button');
    closeBtn.addEventListener('click', () => {
      modal.remove();
    });

    document.body.appendChild(modal);
  }

  showNotification(message) {
    const notification = document.getElementById('notification');
    const messageElement = document.getElementById('notification-message');
    
    if (notification && messageElement) {
      messageElement.textContent = message;
      notification.classList.remove('translate-x-full');
      
      setTimeout(() => {
        notification.classList.add('translate-x-full');
      }, 3000);
    }
  }

  showVideoPreview(videoUrl, title) {
    // 创建视频预览模态框
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-lg p-4 max-w-4xl max-h-4xl overflow-auto">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold text-primary">${title}</h3>
          <button class="text-gray-500 hover:text-gray-700">
            <i class="fa fa-times text-xl"></i>
          </button>
        </div>
        <div class="flex justify-center">
          <video src="${videoUrl}" controls class="max-w-full max-h-96 rounded-lg">
            您的浏览器不支持视频播放
          </video>
        </div>
      </div>
    `;

    // 点击背景关闭
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });

    // 点击关闭按钮
    const closeBtn = modal.querySelector('button');
    closeBtn.addEventListener('click', () => {
      modal.remove();
    });

    document.body.appendChild(modal);
  }

  startAnimations() {
    // 图片轮播动画
    setInterval(() => {
      this.rotateImages();
    }, 5000); // 每5秒轮播一次
  }

  rotateImages() {
    // 简单的图片轮播效果
    const imageItems = document.querySelectorAll('#image-gallery-container img');
    if (imageItems.length > 0) {
      imageItems.forEach((img, index) => {
        setTimeout(() => {
          img.style.transform = 'scale(1.05)';
          setTimeout(() => {
            img.style.transform = 'scale(1)';
          }, 300);
        }, index * 200);
      });
    }
  }

  showMediaPanel() {
    if (this.mediaPanel) {
      this.mediaPanel.classList.remove('translate-x-full');
      this.mediaPanel.classList.add('fade-in');
      
      // 延迟重新渲染，确保面板完全显示
      setTimeout(() => {
        this.renderImageGallery();
        this.renderVideoGallery();
        this.renderImageScroll();
      }, 500);
    }
  }

  hideMediaPanel() {
    if (this.mediaPanel) {
      this.mediaPanel.classList.add('translate-x-full');
      this.mediaPanel.classList.remove('fade-in');
    }
  }

  // 更新知识库数据
  updateKnowledgeData(newData) {
    if (newData.keywords) {
      this.wordCloudData = newData.keywords;
      this.renderWordCloud();
    }
    
    if (newData.images) {
      this.imageData = newData.images;
      this.renderImageScroll();
    }
  }
}

// 导出模块
export default KnowledgeDisplay; 