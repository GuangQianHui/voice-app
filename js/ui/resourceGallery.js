/**
 * 资源展示组件 - 专门用于侧边栏资源展示
 * 提供分类筛选、分页、预览等功能
 * 只显示包含图片或视频资源的项目
 */

import { FileSystemResourceManager } from '../resources/fileSystemResourceManager.js';

class ResourceGallery {
    constructor(options = {}) {
        this.options = {
            containerId: 'resource-gallery-container',
            filterButtons: {
                all: 'filter-all',
                food: 'filter-food',
                craft: 'filter-craft',
                culture: 'filter-culture'
            },
            pagination: {
                prev: 'prev-page',
                next: 'next-page',
                info: 'page-info'
            },
            pageSize: 6,
            ...options
        };

        this.resourceManager = null;
        this.currentCategory = 'all';
        this.currentPage = 1;
        this.filteredResources = [];
        this.isInitialized = false;

        this.init();
    }

    /**
     * 初始化资源展示组件
     */
    async init() {
        try {
            console.log('初始化资源展示组件...');
            
            // 初始化资源管理器
            this.resourceManager = new FileSystemResourceManager();
            await this.resourceManager.init();
            
            // 绑定事件
            this.bindEvents();
            
            // 加载并显示资源
            await this.loadAndDisplayResources();
            
            this.isInitialized = true;
            console.log('资源展示组件初始化完成');
        } catch (error) {
            console.error('资源展示组件初始化失败:', error);
        }
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 分类筛选按钮
        Object.entries(this.options.filterButtons).forEach(([category, buttonId]) => {
            const button = document.getElementById(buttonId);
            if (button) {
                button.addEventListener('click', () => this.filterByCategory(category));
            }
        });

        // 分页按钮
        const prevButton = document.getElementById(this.options.pagination.prev);
        const nextButton = document.getElementById(this.options.pagination.next);
        
        if (prevButton) {
            prevButton.addEventListener('click', () => this.previousPage());
        }
        if (nextButton) {
            nextButton.addEventListener('click', () => this.nextPage());
        }
    }

    /**
     * 加载并显示资源
     */
    async loadAndDisplayResources() {
        try {
            // 获取所有资源
            const allResources = await this.getAllResources();
            
            // 根据当前分类筛选
            this.filteredResources = this.filterResources(allResources, this.currentCategory);
            
            // 显示资源
            this.displayResources();
            
            // 更新分页信息
            this.updatePagination();
            
        } catch (error) {
            console.error('加载资源失败:', error);
            this.showEmptyState();
        }
    }

    /**
     * 获取所有资源
     */
    async getAllResources() {
        const resources = [];
        
        // 从资源管理器获取所有分类的资源
        const categories = ['traditionalFoods', 'traditionalCrafts', 'traditionalOpera'];
        
        for (const category of categories) {
            const categoryResources = this.resourceManager.getResourcesByCategory(category);
            if (categoryResources) {
                Object.values(categoryResources).forEach(resource => {
                    // 只保留包含图片或视频资源的项目
                    if (this.hasImageOrVideoMedia(resource)) {
                        // 添加分类信息
                        resource.category = category;
                        resources.push(resource);
                    }
                });
            }
        }
        
        return resources;
    }

    /**
     * 检查资源是否包含图片或视频媒体
     */
    hasImageOrVideoMedia(resource) {
        if (!resource.media || !Array.isArray(resource.media) || resource.media.length === 0) {
            return false;
        }
        
        return resource.media.some(media => {
            const isVideo = media.type === 'video' || media.name.match(/\.(mp4|avi|mov|wmv|flv|webm)$/i);
            const isImage = media.type === 'image' || media.name.match(/\.(jpg|jpeg|png|gif|webp|bmp)$/i);
            return isVideo || isImage;
        });
    }

    /**
     * 根据分类筛选资源
     */
    filterResources(resources, category) {
        if (category === 'all') {
            return resources;
        }
        
        const categoryMap = {
            'food': 'traditionalFoods',
            'craft': 'traditionalCrafts',
            'culture': 'traditionalOpera'
        };
        
        const targetCategory = categoryMap[category];
        if (!targetCategory) {
            return resources;
        }
        
        return resources.filter(resource => resource.category === targetCategory);
    }

    /**
     * 按分类筛选
     */
    async filterByCategory(category) {
        this.currentCategory = category;
        this.currentPage = 1;
        
        // 更新按钮状态
        this.updateFilterButtons(category);
        
        // 重新加载资源
        await this.loadAndDisplayResources();
    }

    /**
     * 更新筛选按钮状态
     */
    updateFilterButtons(activeCategory) {
        Object.entries(this.options.filterButtons).forEach(([category, buttonId]) => {
            const button = document.getElementById(buttonId);
            if (button) {
                if (category === activeCategory) {
                    button.classList.remove('bg-gray-200', 'text-gray-700');
                    button.classList.add('bg-primary', 'text-white');
                } else {
                    button.classList.remove('bg-primary', 'text-white');
                    button.classList.add('bg-gray-200', 'text-gray-700');
                }
            }
        });
    }

    /**
     * 显示资源
     */
    displayResources() {
        const container = document.getElementById(this.options.containerId);
        if (!container) {
            console.error('资源展示容器未找到');
            return;
        }

        // 计算分页
        const startIndex = (this.currentPage - 1) * this.options.pageSize;
        const endIndex = startIndex + this.options.pageSize;
        const pageResources = this.filteredResources.slice(startIndex, endIndex);

        if (pageResources.length === 0) {
            this.showEmptyState();
            return;
        }

        // 创建资源网格
        const gridHTML = this.createResourceGrid(pageResources);
        container.innerHTML = gridHTML;

        // 绑定预览事件
        this.bindPreviewEvents();
    }

    /**
     * 创建资源网格
     */
    createResourceGrid(resources) {
        const gridItems = resources.map(resource => {
            const media = this.getFirstImageOrVideoMedia(resource);
            const icon = this.getResourceIcon(resource.category);
            const color = this.getCategoryColor(resource.category);
            
            return `
                <div class="resource-item group cursor-pointer" data-resource-id="${resource.id}" data-category="${resource.category}">
                    <div class="relative overflow-hidden rounded-lg bg-white shadow-sm hover:shadow-md transition-all duration-300 border border-gray-200">
                        ${this.createMediaPreview(media, resource.title)}
                        <div class="p-3">
                            <div class="flex items-center justify-between mb-2">
                                <div class="flex items-center space-x-2">
                                    <i class="fa ${icon} text-sm ${color}"></i>
                                    <span class="text-xs text-gray-500">${this.getCategoryName(resource.category)}</span>
                                </div>
                                <span class="text-xs text-gray-400">${this.formatDate(resource.updatedAt)}</span>
                            </div>
                            <h4 class="font-medium text-gray-800 text-sm truncate" title="${resource.title}">${resource.title}</h4>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        return `
            <div class="grid grid-cols-2 gap-3 p-3">
                ${gridItems}
            </div>
        `;
    }

    /**
     * 创建媒体预览
     */
    createMediaPreview(media, title) {
        if (!media) {
            return `
                <div class="h-24 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                    <i class="fa fa-image text-2xl text-gray-400"></i>
                </div>
            `;
        }

        const isVideo = media.type === 'video' || media.name.match(/\.(mp4|avi|mov|wmv|flv|webm)$/i);
        const isImage = media.type === 'image' || media.name.match(/\.(jpg|jpeg|png|gif|webp|bmp)$/i);

        if (isVideo) {
            return `
                <div class="relative h-24 bg-gray-900">
                    <video src="${media.url}" class="w-full h-full object-cover" preload="metadata"></video>
                    <div class="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                        <i class="fa fa-play text-white text-xl"></i>
                    </div>
                </div>
            `;
        } else if (isImage) {
            return `
                <div class="h-24 overflow-hidden">
                    <img src="${media.url}" alt="${title}" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy">
                </div>
            `;
        } else {
            // 如果不是图片或视频，不显示预览
            return `
                <div class="h-24 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                    <i class="fa fa-image text-2xl text-gray-400"></i>
                </div>
            `;
        }
    }

    /**
     * 获取第一个图片或视频媒体文件
     */
    getFirstImageOrVideoMedia(resource) {
        if (!resource.media || !Array.isArray(resource.media) || resource.media.length === 0) {
            return null;
        }
        
        return resource.media.find(media => {
            const isVideo = media.type === 'video' || media.name.match(/\.(mp4|avi|mov|wmv|flv|webm)$/i);
            const isImage = media.type === 'image' || media.name.match(/\.(jpg|jpeg|png|gif|webp|bmp)$/i);
            return isVideo || isImage;
        }) || null;
    }

    /**
     * 获取资源图标
     */
    getResourceIcon(category) {
        const iconMap = {
            'traditionalFoods': 'fa-utensils',
            'traditionalCrafts': 'fa-hammer',
            'traditionalOpera': 'fa-mask'
        };
        return iconMap[category] || 'fa-file';
    }

    /**
     * 获取分类颜色
     */
    getCategoryColor(category) {
        const colorMap = {
            'traditionalFoods': 'text-red-500',
            'traditionalCrafts': 'text-orange-500',
            'traditionalOpera': 'text-purple-500'
        };
        return colorMap[category] || 'text-gray-500';
    }

    /**
     * 获取分类名称
     */
    getCategoryName(category) {
        const nameMap = {
            'traditionalFoods': '传统美食',
            'traditionalCrafts': '传统工艺',
            'traditionalOpera': '传统戏曲'
        };
        return nameMap[category] || '其他';
    }

    /**
     * 格式化日期
     */
    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    }

    /**
     * 绑定预览事件
     */
    bindPreviewEvents() {
        const resourceItems = document.querySelectorAll('.resource-item');
        resourceItems.forEach(item => {
            item.addEventListener('click', () => {
                const resourceId = item.dataset.resourceId;
                const category = item.dataset.category;
                this.previewResource(resourceId, category);
            });
        });
    }

    /**
     * 预览资源
     */
    previewResource(resourceId, category) {
        const resource = this.resourceManager.getResource(category, resourceId);
        if (!resource) {
            console.error('资源未找到:', resourceId);
            return;
        }

        this.showResourceModal(resource);
    }

    /**
     * 显示资源模态框
     */
    showResourceModal(resource) {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        modal.innerHTML = `
            <div class="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div class="p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold text-gray-800">${resource.title}</h3>
                        <button class="text-gray-400 hover:text-gray-600" onclick="this.closest('.fixed').remove()">
                            <i class="fa fa-times"></i>
                        </button>
                    </div>
                    <div class="space-y-4">
                        <p class="text-gray-600">${resource.description || '暂无描述'}</p>
                        ${this.createMediaGallery(resource.media)}
                        ${this.createTagsSection(resource.tags)}
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // 点击背景关闭
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    /**
     * 创建媒体画廊
     */
    createMediaGallery(media) {
        if (!media || media.length === 0) {
            return '';
        }

        // 只过滤出图片和视频文件
        const imageVideoMedia = media.filter(file => {
            const isVideo = file.type === 'video' || file.name.match(/\.(mp4|avi|mov|wmv|flv|webm)$/i);
            const isImage = file.type === 'image' || file.name.match(/\.(jpg|jpeg|png|gif|webp|bmp)$/i);
            return isVideo || isImage;
        });

        if (imageVideoMedia.length === 0) {
            return '';
        }

        const mediaItems = imageVideoMedia.map(file => {
            const isVideo = file.type === 'video' || file.name.match(/\.(mp4|avi|mov|wmv|flv|webm)$/i);
            const isImage = file.type === 'image' || file.name.match(/\.(jpg|jpeg|png|gif|webp|bmp)$/i);

            if (isVideo) {
                return `
                    <div class="bg-gray-100 rounded-lg p-4">
                        <video src="${file.url}" controls class="w-full max-h-64 object-cover rounded"></video>
                        <p class="text-sm text-gray-600 mt-2">${file.name}</p>
                    </div>
                `;
            } else if (isImage) {
                return `
                    <div class="bg-gray-100 rounded-lg p-4">
                        <img src="${file.url}" alt="${file.name}" class="w-full max-h-64 object-cover rounded">
                        <p class="text-sm text-gray-600 mt-2">${file.name}</p>
                    </div>
                `;
            }
        }).join('');

        return `
            <div>
                <h4 class="font-medium text-gray-800 mb-2">图片和视频</h4>
                <div class="space-y-3">
                    ${mediaItems}
                </div>
            </div>
        `;
    }

    /**
     * 创建标签部分
     */
    createTagsSection(tags) {
        if (!tags || tags.length === 0) {
            return '';
        }

        const tagItems = tags.map(tag => `
            <span class="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full mr-2 mb-2">${tag}</span>
        `).join('');

        return `
            <div>
                <h4 class="font-medium text-gray-800 mb-2">标签</h4>
                <div class="flex flex-wrap">
                    ${tagItems}
                </div>
            </div>
        `;
    }

    /**
     * 显示空状态
     */
    showEmptyState() {
        const container = document.getElementById(this.options.containerId);
        if (container) {
            container.innerHTML = `
                <div class="text-center py-8">
                    <i class="fa fa-folder-open text-3xl text-gray-400 mb-3"></i>
                    <p class="text-sm font-medium text-gray-600">暂无图片和视频资源</p>
                    <p class="text-xs text-gray-500 mt-1">当前分类下没有找到相关的图片或视频资源</p>
                </div>
            `;
        }
    }

    /**
     * 上一页
     */
    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.displayResources();
            this.updatePagination();
        }
    }

    /**
     * 下一页
     */
    nextPage() {
        const totalPages = Math.ceil(this.filteredResources.length / this.options.pageSize);
        if (this.currentPage < totalPages) {
            this.currentPage++;
            this.displayResources();
            this.updatePagination();
        }
    }

    /**
     * 更新分页信息
     */
    updatePagination() {
        const totalPages = Math.ceil(this.filteredResources.length / this.options.pageSize);
        const totalItems = this.filteredResources.length;
        
        // 更新分页信息
        const pageInfo = document.getElementById(this.options.pagination.info);
        if (pageInfo) {
            pageInfo.textContent = `第 ${this.currentPage} 页，共 ${totalPages} 页 (${totalItems} 项)`;
        }
        
        // 更新按钮状态
        const prevButton = document.getElementById(this.options.pagination.prev);
        const nextButton = document.getElementById(this.options.pagination.next);
        
        if (prevButton) {
            prevButton.disabled = this.currentPage <= 1;
            prevButton.classList.toggle('opacity-50', this.currentPage <= 1);
        }
        
        if (nextButton) {
            nextButton.disabled = this.currentPage >= totalPages;
            nextButton.classList.toggle('opacity-50', this.currentPage >= totalPages);
        }
    }

    /**
     * 刷新资源
     */
    async refresh() {
        this.currentPage = 1;
        await this.loadAndDisplayResources();
    }

    /**
     * 销毁组件
     */
    destroy() {
        // 清理事件监听器
        Object.values(this.options.filterButtons).forEach(buttonId => {
            const button = document.getElementById(buttonId);
            if (button) {
                button.replaceWith(button.cloneNode(true));
            }
        });

        // 清理分页按钮
        Object.values(this.options.pagination).forEach(buttonId => {
            const button = document.getElementById(buttonId);
            if (button) {
                button.replaceWith(button.cloneNode(true));
            }
        });

        this.isInitialized = false;
    }
}

// 导出组件
export { ResourceGallery }; 