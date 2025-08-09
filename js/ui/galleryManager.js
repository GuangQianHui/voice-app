// 材料管理器
export class GalleryManager {
    constructor() {
        this.materials = [];
        this.categories = [];
        this.isInitialized = false;
    }

    // 初始化材料管理器
    async init() {
        try {
            // 初始化材料数据
            this.materials = [
                {
                    id: 1,
                    name: '传统文化照片',
                    category: '文化',
                    type: 'image',
                    url: 'images/902d71300a7f1ac3efbb4308cffa5e8.jpg',
                    description: '传统建筑风格的文化照片'
                },
                {
                    id: 2,
                    name: '非遗文化视频',
                    category: '文化',
                    type: 'video',
                    url: 'videos/86dbe096dc22e52439b60423ad83e419.mp4',
                    description: '传统文化展示视频'
                },
                {
                    id: 3,
                    name: '传统工艺图片',
                    category: '工艺',
                    type: 'image',
                    url: 'images/image.png',
                    description: '传统手工艺制作过程'
                }
            ];

            // 初始化分类
            this.categories = [
                { id: 1, name: '文化', count: 2 },
                { id: 2, name: '工艺', count: 1 }
            ];

            this.isInitialized = true;
            console.log('材料管理器初始化成功');
        } catch (error) {
            console.error('材料管理器初始化失败:', error);
            throw error;
        }
    }

    // 获取所有材料
    getMaterials() {
        return this.materials;
    }

    // 根据分类获取材料
    getMaterialsByCategory(category) {
        return this.materials.filter(material => material.category === category);
    }

    // 获取所有分类
    getCategories() {
        return this.categories;
    }

    // 添加新材料
    addMaterial(material) {
        const newMaterial = {
            id: this.materials.length + 1,
            ...material
        };
        this.materials.push(newMaterial);
        this.updateCategoryCount(material.category);
        return newMaterial;
    }

    // 更新分类计数
    updateCategoryCount(categoryName) {
        const category = this.categories.find(cat => cat.name === categoryName);
        if (category) {
            category.count = this.getMaterialsByCategory(categoryName).length;
        } else {
            this.categories.push({
                id: this.categories.length + 1,
                name: categoryName,
                count: 1
            });
        }
    }

    // 删除材料
    removeMaterial(materialId) {
        const index = this.materials.findIndex(material => material.id === materialId);
        if (index !== -1) {
            const material = this.materials[index];
            this.materials.splice(index, 1);
            this.updateCategoryCount(material.category);
            return true;
        }
        return false;
    }

    // 搜索材料
    searchMaterials(query) {
        const lowercaseQuery = query.toLowerCase();
        return this.materials.filter(material => 
            material.name.toLowerCase().includes(lowercaseQuery) ||
            material.description.toLowerCase().includes(lowercaseQuery) ||
            material.category.toLowerCase().includes(lowercaseQuery)
        );
    }

    // 获取材料统计信息
    getStatistics() {
        const totalMaterials = this.materials.length;
        const totalCategories = this.categories.length;
        const imageCount = this.materials.filter(m => m.type === 'image').length;
        const videoCount = this.materials.filter(m => m.type === 'video').length;

        return {
            totalMaterials,
            totalCategories,
            imageCount,
            videoCount,
            categories: this.categories
        };
    }

    // 导出材料数据
    exportMaterials() {
        return {
            materials: this.materials,
            categories: this.categories,
            exportDate: new Date().toISOString()
        };
    }

    // 导入材料数据
    importMaterials(data) {
        if (data.materials && Array.isArray(data.materials)) {
            this.materials = data.materials;
        }
        if (data.categories && Array.isArray(data.categories)) {
            this.categories = data.categories;
        }
        console.log('材料数据导入成功');
    }

    // 清理资源
    dispose() {
        this.materials = [];
        this.categories = [];
        this.isInitialized = false;
    }
}

// 创建全局实例
export const galleryManager = new GalleryManager(); 