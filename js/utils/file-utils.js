// 文件工具函数类
export class FileUtils {
    // 检查文件类型
    static isValidFileType(file, allowedTypes) {
        if (!file || !allowedTypes) return false;
        return allowedTypes.includes(file.type);
    }

    // 检查文件大小
    static isValidFileSize(file, maxSize) {
        if (!file || !maxSize) return false;
        return file.size <= maxSize;
    }

    // 读取文件为Base64
    static readFileAsBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    // 读取文件为文本
    static readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }

    // 压缩图片
    static async compressImage(file, quality = 0.8, maxWidth = 1920, maxHeight = 1080) {
        return new Promise((resolve, reject) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();

            img.onload = () => {
                // 计算新的尺寸
                let { width, height } = img;
                if (width > maxWidth || height > maxHeight) {
                    const ratio = Math.min(maxWidth / width, maxHeight / height);
                    width *= ratio;
                    height *= ratio;
                }

                canvas.width = width;
                canvas.height = height;

                // 绘制图片
                ctx.drawImage(img, 0, 0, width, height);

                // 转换为Blob
                canvas.toBlob(resolve, file.type, quality);
            };

            img.onerror = reject;
            img.src = URL.createObjectURL(file);
        });
    }

    // 生成文件预览URL
    static createFilePreviewURL(file) {
        return URL.createObjectURL(file);
    }

    // 释放文件预览URL
    static revokeFilePreviewURL(url) {
        if (url && url.startsWith('blob:')) {
            URL.revokeObjectURL(url);
        }
    }

    // 获取文件扩展名
    static getFileExtension(filename) {
        if (!filename) return '';
        return filename.split('.').pop().toLowerCase();
    }

    // 获取文件名（不含扩展名）
    static getFileNameWithoutExtension(filename) {
        if (!filename) return '';
        return filename.replace(/\.[^/.]+$/, '');
    }

    // 生成唯一文件名
    static generateUniqueFileName(originalName) {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 8);
        const extension = this.getFileExtension(originalName);
        const nameWithoutExt = this.getFileNameWithoutExtension(originalName);
        
        return `${nameWithoutExt}_${timestamp}_${random}.${extension}`;
    }

    // 验证文件格式
    static validateFileFormat(file, allowedFormats) {
        if (!file || !allowedFormats) return false;
        
        const extension = this.getFileExtension(file.name);
        return allowedFormats.includes(extension);
    }

    // 创建文件下载链接
    static createDownloadLink(data, filename, mimeType = 'application/octet-stream') {
        const blob = new Blob([data], { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // 清理URL
        setTimeout(() => URL.revokeObjectURL(url), 100);
    }

    // 格式化文件大小
    static formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // 检查是否为图片文件
    static isImageFile(file) {
        return file && file.type.startsWith('image/');
    }

    // 检查是否为视频文件
    static isVideoFile(file) {
        return file && file.type.startsWith('video/');
    }

    // 检查是否为音频文件
    static isAudioFile(file) {
        return file && file.type.startsWith('audio/');
    }

    // 获取文件类型图标
    static getFileTypeIcon(file) {
        if (this.isImageFile(file)) return '🖼️';
        if (this.isVideoFile(file)) return '🎥';
        if (this.isAudioFile(file)) return '🎵';
        return '📄';
    }

    // 格式化时长
    static formatDuration(seconds) {
        if (!seconds || seconds < 0) return '00:00';
        
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        
        if (hours > 0) {
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        } else {
            return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
    }

    // 格式化日期
    static formatDate(date, format = 'YYYY-MM-DD HH:mm:ss') {
        if (!date) return '';
        
        const d = new Date(date);
        if (isNaN(d.getTime())) return '';
        
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');
        
        return format
            .replace('YYYY', year)
            .replace('MM', month)
            .replace('DD', day)
            .replace('HH', hours)
            .replace('mm', minutes)
            .replace('ss', seconds);
    }
}

// 导出独立的工具函数
export function formatFileSize(bytes) {
    return FileUtils.formatFileSize(bytes);
}

export function formatDuration(seconds) {
    return FileUtils.formatDuration(seconds);
}

export function formatDate(date, format) {
    return FileUtils.formatDate(date, format);
} 