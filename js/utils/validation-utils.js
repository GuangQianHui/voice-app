// 数据验证工具函数类
export class ValidationUtils {
    // 验证邮箱格式
    static isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // 验证手机号格式
    static isValidPhone(phone) {
        const phoneRegex = /^1[3-9]\d{9}$/;
        return phoneRegex.test(phone);
    }

    // 验证URL格式
    static isValidUrl(url) {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    }

    // 验证文件名
    static isValidFileName(filename) {
        if (!filename) return false;
        
        // 检查非法字符
        const invalidChars = /[<>:"/\\|?*]/;
        return !invalidChars.test(filename);
    }

    // 验证文件路径
    static isValidFilePath(path) {
        if (!path) return false;
        
        // 检查路径格式
        const pathRegex = /^[a-zA-Z0-9\/\\\-_\.]+$/;
        return pathRegex.test(path);
    }

    // 验证JSON格式
    static isValidJson(str) {
        try {
            JSON.parse(str);
            return true;
        } catch {
            return false;
        }
    }

    // 验证数字范围
    static isInRange(value, min, max) {
        const num = parseFloat(value);
        return !isNaN(num) && num >= min && num <= max;
    }

    // 验证字符串长度
    static isValidLength(str, minLength, maxLength) {
        if (!str) return false;
        return str.length >= minLength && str.length <= maxLength;
    }

    // 验证必填字段
    static isRequired(value) {
        if (value === null || value === undefined) return false;
        if (typeof value === 'string') return value.trim().length > 0;
        if (Array.isArray(value)) return value.length > 0;
        return true;
    }

    // 验证资源数据格式
    static isValidResourceData(data) {
        if (!data || typeof data !== 'object') {
            console.error('验证失败: 数据不是对象', data);
            return false;
        }
        
        // 只验证title和description，category由addResource方法的参数提供
        const requiredFields = ['title', 'description'];
        for (const field of requiredFields) {
            if (!this.isRequired(data[field])) {
                console.error(`验证失败: 缺少必需字段 ${field}`, data);
                return false;
            }
        }
        
        console.log('资源数据验证通过:', data);
        return true;
    }

    // 验证媒体文件数据
    static isValidMediaData(data) {
        if (!data || typeof data !== 'object') return false;
        
        // 检查必要字段
        if (!data.name || !data.type) return false;
        
        // 检查文件类型
        const allowedTypes = ['image', 'video', 'audio'];
        if (!allowedTypes.includes(data.type)) return false;
        
        return true;
    }

    // 验证配置数据
    static isValidConfigData(data) {
        if (!data || typeof data !== 'object') return false;
        
        // 检查基本配置
        if (!data.language || !data.sensitivity) return false;
        
        // 检查数值范围
        if (!this.isInRange(data.sensitivity, 0, 100)) return false;
        
        return true;
    }

    // 验证音频设置
    static isValidAudioSettings(settings) {
        if (!settings || typeof settings !== 'object') return false;
        
        const audioFields = ['pitch', 'rate', 'volume', 'timbre'];
        for (const field of audioFields) {
            if (settings[field] !== undefined) {
                if (!this.isInRange(settings[field], 0, 2)) return false;
            }
        }
        
        return true;
    }

    // 验证语音识别设置
    static isValidSpeechSettings(settings) {
        if (!settings || typeof settings !== 'object') return false;
        
        // 检查语言设置
        if (settings.language && !this.isValidLanguage(settings.language)) {
            return false;
        }
        
        // 检查布尔值设置
        const booleanFields = ['autoPunctuation', 'autoRead', 'saveHistory'];
        for (const field of booleanFields) {
            if (settings[field] !== undefined && typeof settings[field] !== 'boolean') {
                return false;
            }
        }
        
        return true;
    }

    // 验证语言代码
    static isValidLanguage(language) {
        const validLanguages = ['zh-CN', 'zh-HK', 'zh-TW', 'en-US'];
        return validLanguages.includes(language);
    }

    // 验证设备ID
    static isValidDeviceId(deviceId) {
        if (!deviceId) return false;
        return typeof deviceId === 'string' && deviceId.length > 0;
    }

    // 验证时间戳
    static isValidTimestamp(timestamp) {
        if (!timestamp) return false;
        const date = new Date(timestamp);
        return !isNaN(date.getTime());
    }

    // 验证UUID格式
    static isValidUUID(uuid) {
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        return uuidRegex.test(uuid);
    }

    // 验证颜色值
    static isValidColor(color) {
        if (!color) return false;
        
        // 检查十六进制颜色
        const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
        if (hexRegex.test(color)) return true;
        
        // 检查RGB颜色
        const rgbRegex = /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/;
        if (rgbRegex.test(color)) return true;
        
        // 检查RGBA颜色
        const rgbaRegex = /^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*[0-9.]+\s*\)$/;
        return rgbaRegex.test(color);
    }

    // 获取验证错误信息
    static getValidationError(field, value, rules) {
        if (!rules) return null;
        
        for (const rule of rules) {
            const { type, message, ...params } = rule;
            
            let isValid = true;
            switch (type) {
                case 'required':
                    isValid = this.isRequired(value);
                    break;
                case 'email':
                    isValid = this.isValidEmail(value);
                    break;
                case 'phone':
                    isValid = this.isValidPhone(value);
                    break;
                case 'url':
                    isValid = this.isValidUrl(value);
                    break;
                case 'range':
                    isValid = this.isInRange(value, params.min, params.max);
                    break;
                case 'length':
                    isValid = this.isValidLength(value, params.min, params.max);
                    break;
                case 'json':
                    isValid = this.isValidJson(value);
                    break;
                default:
                    isValid = true;
            }
            
            if (!isValid) {
                return message || `字段 ${field} 验证失败`;
            }
        }
        
        return null;
    }

    // 验证文件
    static validateFile(file, options = {}) {
        if (!file) {
            return { isValid: false, error: '文件不能为空' };
        }

        const {
            maxSize = 100 * 1024 * 1024, // 默认100MB
            allowedTypes = [],
            allowedExtensions = []
        } = options;

        // 检查文件大小
        if (file.size > maxSize) {
            return { 
                isValid: false, 
                error: `文件大小不能超过 ${this.formatFileSize(maxSize)}` 
            };
        }

        // 检查文件类型
        if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
            return { 
                isValid: false, 
                error: `不支持的文件类型: ${file.type}` 
            };
        }

        // 检查文件扩展名
        if (allowedExtensions.length > 0) {
            const extension = file.name.split('.').pop()?.toLowerCase();
            if (!allowedExtensions.includes(extension)) {
                return { 
                    isValid: false, 
                    error: `不支持的文件扩展名: ${extension}` 
                };
            }
        }

        return { isValid: true, error: null };
    }

    // 验证图片文件
    static validateImage(file, options = {}) {
        const imageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
        
        return this.validateFile(file, {
            maxSize: options.maxSize || 10 * 1024 * 1024, // 默认10MB
            allowedTypes: imageTypes,
            allowedExtensions: imageExtensions,
            ...options
        });
    }

    // 验证视频文件
    static validateVideo(file, options = {}) {
        const videoTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm'];
        const videoExtensions = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm'];
        
        return this.validateFile(file, {
            maxSize: options.maxSize || 500 * 1024 * 1024, // 默认500MB
            allowedTypes: videoTypes,
            allowedExtensions: videoExtensions,
            ...options
        });
    }

    // 验证音频文件
    static validateAudio(file, options = {}) {
        const audioTypes = ['audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/aac'];
        const audioExtensions = ['mp3', 'wav', 'ogg', 'm4a', 'aac'];
        
        return this.validateFile(file, {
            maxSize: options.maxSize || 50 * 1024 * 1024, // 默认50MB
            allowedTypes: audioTypes,
            allowedExtensions: audioExtensions,
            ...options
        });
    }

    // 格式化文件大小
    static formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// 导出独立的验证函数
export function validateFile(file, options) {
    return ValidationUtils.validateFile(file, options);
}

export function validateImage(file, options) {
    return ValidationUtils.validateImage(file, options);
}

export function validateVideo(file, options) {
    return ValidationUtils.validateVideo(file, options);
}

export function validateAudio(file, options) {
    return ValidationUtils.validateAudio(file, options);
} 