import { STATUS_TYPES, NOTIFICATION_TYPES } from '../data/config.js';

// UI工具函数类
export class Utils {
    // 显示状态消息
    static showStatus(message, type = STATUS_TYPES.INFO) {
        const statusBar = document.getElementById('status-bar');
        const statusMessage = document.getElementById('status-message');
        
        if (!statusBar || !statusMessage) return;

        statusBar.classList.remove('hidden',
            'bg-blue-50', 'border-primary', 'text-primary',
            'bg-green-50', 'border-secondary', 'text-secondary',
            'bg-red-50', 'border-danger', 'text-danger',
            'bg-yellow-50', 'border-yellow-400', 'text-yellow-800');

        switch (type) {
            case STATUS_TYPES.INFO:
                statusBar.classList.add('bg-blue-50', 'border-primary', 'text-primary');
                break;
            case STATUS_TYPES.SUCCESS:
                statusBar.classList.add('bg-green-50', 'border-secondary', 'text-secondary');
                break;
            case STATUS_TYPES.ERROR:
                statusBar.classList.add('bg-red-50', 'border-danger', 'text-danger');
                break;
            case STATUS_TYPES.WARNING:
                statusBar.classList.add('bg-yellow-50', 'border-yellow-400', 'text-yellow-800');
                break;
        }

        statusMessage.textContent = message;

        // 错误和警告信息不会自动隐藏，其他信息5秒后隐藏
        if (type !== STATUS_TYPES.ERROR && type !== STATUS_TYPES.WARNING) {
            clearTimeout(window.statusTimeout);
            window.statusTimeout = setTimeout(() => {
                statusBar.classList.add('hidden');
            }, 5000);
        }
    }

    // 显示通知
    static showNotification(message, type = NOTIFICATION_TYPES.INFO) {
        const notification = document.getElementById('notification');
        if (!notification) return;

        notification.classList.remove('bg-blue-500', 'bg-green-500', 'bg-red-500', 'bg-yellow-500');

        switch (type) {
            case NOTIFICATION_TYPES.INFO:
                notification.classList.add('bg-blue-500');
                break;
            case NOTIFICATION_TYPES.SUCCESS:
                notification.classList.add('bg-green-500');
                break;
            case NOTIFICATION_TYPES.ERROR:
                notification.classList.add('bg-red-500');
                break;
            case NOTIFICATION_TYPES.WARNING:
                notification.classList.add('bg-yellow-500');
                break;
        }

        notification.textContent = message;
        notification.classList.remove('translate-y-20', 'opacity-0');

        // 3秒后隐藏通知
        clearTimeout(window.notificationTimeout);
        window.notificationTimeout = setTimeout(() => {
            notification.classList.add('translate-y-20', 'opacity-0');
        }, 3000);
    }

    // 滚动到对话底部
    static scrollToBottom() {
        const chatMessages = document.getElementById('chat-messages');
        if (chatMessages) {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }

    // 更新音色文本描述
    static updateTimbreText(value) {
        let text = '';
        if (value < 30) {
            text = '柔和';
        } else if (value < 70) {
            text = '自然';
        } else {
            text = '清脆';
        }
        return text;
    }

    // 检查浏览器支持
    static checkBrowserSupport() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const hasSpeechRecognition = !!SpeechRecognition;
        const hasMediaDevices = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
        const hasAudioContext = !!(window.AudioContext || window.webkitAudioContext);

        return {
            speechRecognition: hasSpeechRecognition,
            mediaDevices: hasMediaDevices,
            audioContext: hasAudioContext
        };
    }

    // 延迟函数
    static delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // 防抖函数
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // 节流函数
    static throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // 生成唯一ID
    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // 格式化时间
    static formatTime(date) {
        return date.toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }

    // 检查是否为移动设备
    static isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }

    // 检查是否为触摸设备
    static isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }
} 