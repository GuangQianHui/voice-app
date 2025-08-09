// API客户端 - 与Node.js服务器通信
export class ApiClient {
    constructor() {
        // 动态计算后端地址：优先 window.API_BASE_URL，其次同源地址，最后回退本地开发地址
        let originCandidate = null;
        if (typeof window !== 'undefined' && window.location && typeof window.location.origin === 'string') {
            originCandidate = window.location.origin;
            if (originCandidate.startsWith('file://')) {
                originCandidate = null;
            }
        }
        const runtimeBaseUrl = (typeof window !== 'undefined' && (window.API_BASE_URL || originCandidate)) || 'http://localhost:3000';
        this.baseUrl = runtimeBaseUrl;
        this.socket = null;
        this.isConnected = false;
    }

    // 初始化Socket.IO连接
    initSocket() {
        if (typeof io !== 'undefined') {
            this.socket = io(this.baseUrl);
            
            this.socket.on('connect', () => {
                console.log('已连接到服务器');
                this.isConnected = true;
            });
            
            this.socket.on('disconnect', () => {
                console.log('与服务器断开连接');
                this.isConnected = false;
            });
            
            this.socket.on('speech-update', (data) => {
                console.log('收到语音更新:', data);
                this.handleSpeechUpdate(data);
            });
            
            this.socket.on('ai-update', (data) => {
                console.log('收到AI更新:', data);
                this.handleAiUpdate(data);
            });
            
            this.socket.on('media-update', (data) => {
                console.log('收到媒体更新:', data);
                this.handleMediaUpdate(data);
            });
        }
    }

    // 获取服务器状态
    async getStatus() {
        try {
            const response = await fetch(`${this.baseUrl}/api/status`);
            return await response.json();
        } catch (error) {
            console.error('获取服务器状态失败:', error);
            return null;
        }
    }

    // 发送语音识别请求
    async recognizeSpeech(audioData, language = 'zh-CN') {
        try {
            const response = await fetch(`${this.baseUrl}/api/speech/recognize`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    audioData: audioData,
                    language: language
                })
            });
            
            const result = await response.json();
            
            // 通过Socket.IO发送结果
            if (this.socket && this.isConnected) {
                this.socket.emit('speech-result', result);
            }
            
            return result;
        } catch (error) {
            console.error('语音识别请求失败:', error);
            return null;
        }
    }

    // 发送文本转语音请求
    async synthesizeSpeech(text, voice = 'female', rate = 1.0, pitch = 1.0) {
        try {
            const response = await fetch(`${this.baseUrl}/api/speech/synthesize`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: text,
                    voice: voice,
                    rate: rate,
                    pitch: pitch
                })
            });
            
            const result = await response.json();
            
            // 通过Socket.IO发送AI回复
            if (this.socket && this.isConnected) {
                this.socket.emit('ai-response', {
                    text: text,
                    audioUrl: result.audioUrl,
                    timestamp: new Date().toISOString()
                });
            }
            
            return result;
        } catch (error) {
            console.error('文本转语音请求失败:', error);
            return null;
        }
    }

    // 上传文件
    async uploadFile(file) {
        try {
            const formData = new FormData();
            formData.append('file', file);
            
            const response = await fetch(`${this.baseUrl}/api/upload`, {
                method: 'POST',
                body: formData
            });
            
            return await response.json();
        } catch (error) {
            console.error('文件上传失败:', error);
            return null;
        }
    }

    // 获取媒体资源
    async getMedia() {
        try {
            const response = await fetch(`${this.baseUrl}/api/media`);
            return await response.json();
        } catch (error) {
            console.error('获取媒体资源失败:', error);
            return [];
        }
    }

    // 发送聊天消息
    async sendChatMessage(message, context = []) {
        try {
            const response = await fetch(`${this.baseUrl}/api/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: message,
                    context: context
                })
            });
            
            const result = await response.json();
            
            // 通过Socket.IO发送聊天消息
            if (this.socket && this.isConnected) {
                this.socket.emit('ai-response', {
                    message: message,
                    response: result.response,
                    timestamp: result.timestamp
                });
            }
            
            return result;
        } catch (error) {
            console.error('发送聊天消息失败:', error);
            return null;
        }
    }

    // 处理语音更新
    handleSpeechUpdate(data) {
        // 触发自定义事件
        document.dispatchEvent(new CustomEvent('speechUpdate', {
            detail: data
        }));
    }

    // 处理AI更新
    handleAiUpdate(data) {
        // 触发自定义事件
        document.dispatchEvent(new CustomEvent('aiUpdate', {
            detail: data
        }));
    }

    // 处理媒体更新
    handleMediaUpdate(data) {
        // 触发自定义事件
        document.dispatchEvent(new CustomEvent('mediaUpdate', {
            detail: data
        }));
    }

    // 断开连接
    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this.isConnected = false;
        }
    }
}

// 创建全局API客户端实例
export const apiClient = new ApiClient(); 