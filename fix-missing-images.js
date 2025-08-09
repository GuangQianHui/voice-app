const fs = require('fs');
const path = require('path');

// 修复缺失图片文件的脚本
function fixMissingImages() {
    console.log('开始修复缺失的图片文件路径...');
    
    // 获取实际存在的图片文件
    const imagesDir = path.join(__dirname, 'resources', 'images');
    const existingImages = [];
    
    if (fs.existsSync(imagesDir)) {
        const files = fs.readdirSync(imagesDir);
        files.forEach(file => {
            if (file.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
                existingImages.push(file);
            }
        });
    }
    
    console.log('找到的图片文件:', existingImages);
    
    // 修复数据文件
    const dataFiles = [
        'resources/knowledge/traditionalFoods/data.json',
        'resources/knowledge/traditionalCrafts/data.json',
        'resources/knowledge/traditionalOpera/data.json'
    ];
    
    dataFiles.forEach(filePath => {
        if (fs.existsSync(filePath)) {
            console.log(`处理文件: ${filePath}`);
            fixDataFileImages(filePath, existingImages);
        }
    });
    
    console.log('图片路径修复完成！');
}

function fixDataFileImages(filePath, existingImages) {
    try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        let hasChanges = false;
        
        const resources = data.resources || data;
        
        Object.keys(resources).forEach(resourceId => {
            const resource = resources[resourceId];
            
            if (resource.media && Array.isArray(resource.media)) {
                resource.media.forEach(media => {
                    if (media.url && media.url.includes('/resources/images/')) {
                        // 提取文件名
                        const fileName = media.url.split('/').pop();
                        
                        // 检查文件是否存在
                        const filePath = path.join(__dirname, 'resources', 'images', fileName);
                        if (!fs.existsSync(filePath)) {
                            console.log(`文件不存在: ${fileName}`);
                            
                            // 尝试找到合适的替代图片
                            const replacementImage = findReplacementImage(fileName, existingImages);
                            if (replacementImage) {
                                console.log(`替换为: ${replacementImage}`);
                                media.url = `/resources/images/${replacementImage}`;
                                hasChanges = true;
                            } else {
                                console.log(`未找到合适的替代图片: ${fileName}`);
                                // 移除不存在的媒体文件
                                const index = resource.media.indexOf(media);
                                if (index > -1) {
                                    resource.media.splice(index, 1);
                                    hasChanges = true;
                                }
                            }
                        }
                    }
                });
            }
        });
        
        if (hasChanges) {
            fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
            console.log(`已保存修复后的文件: ${filePath}`);
        } else {
            console.log(`文件无需修复: ${filePath}`);
        }
        
    } catch (error) {
        console.error(`处理文件 ${filePath} 时出错:`, error.message);
    }
}

function findReplacementImage(originalFileName, existingImages) {
    // 根据文件名特征查找合适的替代图片
    const fileName = originalFileName.toLowerCase();
    
    // 定义关键词映射
    const keywordMap = {
        '木雕': ['wood', 'carving', 'sculpture'],
        '景泰蓝': ['cloisonne', 'enamel', 'craft'],
        '石雕': ['stone', 'sculpture', 'carving'],
        '西湖醋鱼': ['fish', 'dish', 'food'],
        '东坡肉': ['pork', 'meat', 'dish'],
        '龙井虾仁': ['shrimp', 'tea', 'dish']
    };
    
    // 查找匹配的图片
    for (const [keyword, searchTerms] of Object.entries(keywordMap)) {
        if (fileName.includes(keyword.toLowerCase())) {
            for (const image of existingImages) {
                const imageLower = image.toLowerCase();
                for (const term of searchTerms) {
                    if (imageLower.includes(term)) {
                        return image;
                    }
                }
            }
        }
    }
    
    // 如果没有找到匹配的，返回第一个可用的图片
    if (existingImages.length > 0) {
        return existingImages[0];
    }
    
    return null;
}

// 验证修复结果
function validateImagePaths() {
    console.log('\n验证图片路径...');
    
    const dataFiles = [
        'resources/knowledge/traditionalFoods/data.json',
        'resources/knowledge/traditionalCrafts/data.json',
        'resources/knowledge/traditionalOpera/data.json'
    ];
    
    dataFiles.forEach(filePath => {
        if (fs.existsSync(filePath)) {
            console.log(`\n验证文件: ${filePath}`);
            validateDataFileImages(filePath);
        }
    });
}

function validateDataFileImages(filePath) {
    try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        let validCount = 0;
        let invalidCount = 0;
        
        const resources = data.resources || data;
        
        Object.keys(resources).forEach(resourceId => {
            const resource = resources[resourceId];
            
            if (resource.media && Array.isArray(resource.media)) {
                resource.media.forEach(media => {
                    if (media.url && media.url.includes('/resources/images/')) {
                        const fileName = media.url.split('/').pop();
                        const filePath = path.join(__dirname, 'resources', 'images', fileName);
                        
                        if (fs.existsSync(filePath)) {
                            validCount++;
                        } else {
                            invalidCount++;
                            console.log(`  ❌ 图片不存在: ${resourceId} -> ${fileName}`);
                        }
                    }
                });
            }
        });
        
        console.log(`  ✅ 有效图片: ${validCount} 个`);
        console.log(`  ❌ 无效图片: ${invalidCount} 个`);
        
    } catch (error) {
        console.error(`验证文件 ${filePath} 时出错:`, error.message);
    }
}

// 运行修复
if (require.main === module) {
    console.log('=== 缺失图片修复工具 ===');
    
    const args = process.argv.slice(2);
    if (args.includes('--validate')) {
        validateImagePaths();
    } else {
        fixMissingImages();
        console.log('\n=== 修复完成，正在验证... ===');
        validateImagePaths();
    }
}

module.exports = { fixMissingImages, validateImagePaths }; 
 