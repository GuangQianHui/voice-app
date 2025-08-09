/**
 * 图标管理器
 * 负责处理图标的动态加载、分类显示和选择
 */
export class IconManager {
    constructor() {
        this.config = null;
        this.icons = {};
        this.currentCategory = null;
    }

    /**
     * 初始化图标管理器
     * @param {Object} config - 配置文件
     */
    async init(config) {
        this.config = config;
        this.icons = config.icons || {};
        console.log('图标管理器初始化完成', this.icons);
    }

    /**
     * 获取指定分类的图标列表
     * @param {string} category - 资源分类
     * @returns {Array} 图标列表
     */
    getIconsByCategory(category) {
        if (category && this.icons[category]) {
            return this.icons[category];
        }
        // 如果没有指定分类或分类不存在，返回通用图标
        return this.icons.common || [];
    }

    /**
     * 获取所有图标（用于未选择分类时显示）
     * @returns {Array} 所有图标
     */
    getAllIcons() {
        const allIcons = [];
        
        // 添加通用图标
        if (this.icons.common) {
            allIcons.push(...this.icons.common);
        }
        
        // 添加各分类图标
        Object.keys(this.icons).forEach(category => {
            if (category !== 'common' && this.icons[category]) {
                allIcons.push(...this.icons[category]);
            }
        });
        
        return allIcons;
    }

    /**
     * 根据分类更新图标选择器
     * @param {string} category - 资源分类
     * @param {HTMLElement} selectElement - 图标选择器元素
     */
    updateIconSelector(category, selectElement) {
        if (!selectElement) return;

        // 清空现有选项
        selectElement.innerHTML = '<option value="">选择图标</option>';

        let iconsToShow = [];
        
        if (category && this.icons[category]) {
            // 显示指定分类的图标
            iconsToShow = this.icons[category];
            console.log(`显示 ${category} 分类的图标:`, iconsToShow);
        } else {
            // 显示所有图标
            iconsToShow = this.getAllIcons();
            console.log('显示所有图标:', iconsToShow);
        }

        // 添加图标选项
        iconsToShow.forEach(icon => {
            const option = document.createElement('option');
            option.value = icon.value;
            option.textContent = icon.label;
            option.title = icon.description;
            selectElement.appendChild(option);
        });

        // 添加分隔线（当显示所有图标时）
        if (!category || !this.icons[category]) {
            const separator = document.createElement('option');
            separator.disabled = true;
            separator.textContent = '───────────';
            selectElement.appendChild(separator);
        }
    }

    /**
     * 创建图标预览元素
     * @param {string} iconValue - 图标值
     * @param {string} iconLabel - 图标标签
     * @param {string} description - 图标描述
     * @returns {HTMLElement} 图标预览元素
     */
    createIconPreview(iconValue, iconLabel, description) {
        const iconDiv = document.createElement('div');
        iconDiv.className = 'icon-preview-item';
        iconDiv.innerHTML = `
            <div class="icon-preview-content">
                <i class="fas ${iconValue}"></i>
                <span class="icon-label">${iconLabel}</span>
            </div>
            <div class="icon-description">${description}</div>
        `;
        return iconDiv;
    }

    /**
     * 创建图标选择网格
     * @param {string} category - 资源分类
     * @param {Function} onSelect - 选择回调函数
     * @returns {HTMLElement} 图标选择网格容器
     */
    createIconGrid(category, onSelect) {
        const gridContainer = document.createElement('div');
        gridContainer.className = 'icon-grid-container';
        
        const iconsToShow = category && this.icons[category] 
            ? this.icons[category] 
            : this.getAllIcons();

        const grid = document.createElement('div');
        grid.className = 'icon-grid';

        iconsToShow.forEach(icon => {
            const iconItem = this.createIconPreview(icon.value, icon.label, icon.description);
            iconItem.addEventListener('click', () => {
                if (onSelect) {
                    onSelect(icon.value, icon.label);
                }
            });
            grid.appendChild(iconItem);
        });

        gridContainer.appendChild(grid);
        return gridContainer;
    }

    /**
     * 获取图标信息
     * @param {string} iconValue - 图标值
     * @returns {Object|null} 图标信息
     */
    getIconInfo(iconValue) {
        // 在所有分类中查找图标
        for (const category in this.icons) {
            const icon = this.icons[category].find(icon => icon.value === iconValue);
            if (icon) {
                return icon;
            }
        }
        return null;
    }

    /**
     * 验证图标值是否有效
     * @param {string} iconValue - 图标值
     * @returns {boolean} 是否有效
     */
    isValidIcon(iconValue) {
        return this.getIconInfo(iconValue) !== null;
    }

    /**
     * 获取分类的默认图标
     * @param {string} category - 资源分类
     * @returns {string} 默认图标值
     */
    getDefaultIconForCategory(category) {
        if (this.config && this.config.categories && this.config.categories[category]) {
            return this.config.categories[category].icon;
        }
        return 'fa-book'; // 默认图标
    }
}

// 导出单例实例
export const iconManager = new IconManager(); 