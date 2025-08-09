const fs = require('fs');
const path = require('path');

// 修复文件路径的脚本
function fixFilePaths() {
    console.log('开始修复文件路径...');
    
    // 定义需要修复的数据文件
    const dataFiles = [
        'resources/knowledge/traditionalFoods/data.json',
        'resources/knowledge/traditionalCrafts/data.json',
        'resources/knowledge/traditionalOpera/data.json'
    ];
    
    dataFiles.forEach(filePath => {
        if (fs.existsSync(filePath)) {
            console.log(`处理文件: ${filePath}`);
            fixDataFile(filePath);
        } else {
            console.log(`文件不存在: ${filePath}`);
        }
    });
    
    console.log('文件路径修复完成！');
}

function fixDataFile(filePath) {
    try {
        // 读取数据文件
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        let hasChanges = false;
        
        // 检查是否有resources字段
        const resources = data.resources || data;
        
        // 遍历所有资源
        Object.keys(resources).forEach(resourceId => {
            const resource = resources[resourceId];
            
            if (resource.media && Array.isArray(resource.media)) {
                resource.media.forEach(media => {
                    if (media.url) {
                        const originalUrl = media.url;
                        const fixedUrl = fixMediaUrl(originalUrl, media.name, media.type);
                        
                        if (originalUrl !== fixedUrl) {
                            console.log(`修复路径: ${resourceId} -> ${originalUrl} -> ${fixedUrl}`);
                            media.url = fixedUrl;
                            hasChanges = true;
                        }
                    }
                });
            }
        });
        
        // 如果有修改，保存文件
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

function fixMediaUrl(url, fileName, fileType) {
    // 如果URL已经是正确的格式，直接返回
    if (url.startsWith('/resources/')) {
        return url;
    }
    
    // 提取文件名
    let fileNameOnly = url.split('/').pop();
    if (!fileNameOnly) {
        fileNameOnly = fileName;
    }
    
    // 根据文件类型确定正确的路径
    if (fileType === 'image' || fileNameOnly.match(/\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i)) {
        return `/resources/images/${fileNameOnly}`;
    } else if (fileType === 'video' || fileNameOnly.match(/\.(mp4|avi|mov|wmv|flv|mkv|webm)$/i)) {
        return `/resources/videos/${fileNameOnly}`;
    } else if (fileType === 'audio' || fileNameOnly.match(/\.(mp3|wav|ogg|aac|flac|m4a)$/i)) {
        return `/resources/audio/${fileNameOnly}`;
    } else {
        return `/resources/documents/${fileNameOnly}`;
    }
}

// 检查文件是否存在
function checkFileExists(filePath) {
    const fullPath = path.join(__dirname, filePath.replace(/^\//, ''));
    return fs.existsSync(fullPath);
}

// 验证修复结果
function validateFixes() {
    console.log('\n验证修复结果...');
    
    const dataFiles = [
        'resources/knowledge/traditionalFoods/data.json',
        'resources/knowledge/traditionalCrafts/data.json',
        'resources/knowledge/traditionalOpera/data.json'
    ];
    
    dataFiles.forEach(filePath => {
        if (fs.existsSync(filePath)) {
            console.log(`\n验证文件: ${filePath}`);
            validateDataFile(filePath);
        }
    });
}

function validateDataFile(filePath) {
    try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        let errorCount = 0;
        let validCount = 0;
        
        // 检查是否有resources字段
        const resources = data.resources || data;
        
        Object.keys(resources).forEach(resourceId => {
            const resource = resources[resourceId];
            
            if (resource.media && Array.isArray(resource.media)) {
                resource.media.forEach(media => {
                    if (media.url) {
                        if (media.url.startsWith('/resources/')) {
                            validCount++;
                        } else {
                            errorCount++;
                            console.log(`  ❌ 错误路径: ${resourceId} -> ${media.url}`);
                        }
                    }
                });
            }
        });
        
        console.log(`  ✅ 正确路径: ${validCount} 个`);
        console.log(`  ❌ 错误路径: ${errorCount} 个`);
        
    } catch (error) {
        console.error(`验证文件 ${filePath} 时出错:`, error.message);
    }
}

// 运行修复
if (require.main === module) {
    console.log('=== 文件路径修复工具 ===');
    
    // 检查是否需要验证
    const args = process.argv.slice(2);
    if (args.includes('--validate')) {
        validateFixes();
    } else {
        fixFilePaths();
        console.log('\n=== 修复完成，正在验证... ===');
        validateFixes();
    }
}

module.exports = { fixFilePaths, validateFixes, fixMediaUrl }; 