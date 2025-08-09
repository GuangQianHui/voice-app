// 字符串工具函数

// 应用自动标点
export function applyAutoPunctuation(text, language) {
    if (!text) return text;

    let result = text;

    // 添加句尾标点
    if (!result.endsWith('.') && !result.endsWith('!') && !result.endsWith('?') &&
        !result.endsWith('。') && !result.endsWith('！') && !result.endsWith('？')) {

        // 根据文本长度和内容猜测合适的标点
        if (result.length > 15) {
            result += language.startsWith('zh') ? '。' : '.';
        } else if (result.trim().toLowerCase().startsWith('what') ||
            result.trim().toLowerCase().startsWith('how') ||
            result.trim().toLowerCase().startsWith('why') ||
            result.trim().startsWith('什么') ||
            result.trim().startsWith('如何') ||
            result.trim().startsWith('为什么')) {
            result += language.startsWith('zh') ? '？' : '?';
        }
    }

    return result;
}

// 模糊匹配函数
export function fuzzyMatch(input, target, threshold = 0.6) {
    if (!input || !target) return false;
    
    const inputLower = input.toLowerCase();
    const targetLower = target.toLowerCase();
    
    // 完全匹配
    if (inputLower.includes(targetLower) || targetLower.includes(inputLower)) {
        return true;
    }
    
    // 计算相似度
    const similarity = calculateSimilarity(inputLower, targetLower);
    return similarity >= threshold;
}

// 计算字符串相似度
function calculateSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
}

// 计算编辑距离
function levenshteinDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
        matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
        matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
        for (let j = 1; j <= str1.length; j++) {
            if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }
    
    return matrix[str2.length][str1.length];
}

// 文本清理函数
export function cleanText(text) {
    if (!text) return '';
    return text.trim().replace(/\s+/g, ' ');
}

// 提取关键词
export function extractKeywords(text, keywords) {
    if (!text || !keywords) return [];
    
    const textLower = text.toLowerCase();
    return keywords.filter(keyword => 
        textLower.includes(keyword.toLowerCase())
    );
}

// 格式化文件大小
export function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
} 