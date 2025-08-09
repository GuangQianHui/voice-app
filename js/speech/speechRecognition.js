import { CONFIG, MEDIA_RESOURCES, AI_GENERATED_MEDIA, MEDIA_GENERATION_PROMPTS } from '../data/config.js';
import { Utils, fuzzyMatch, applyAutoPunctuation } from '../utils/index.js';
import { DialogueManager } from '../managers/dialogueManager.js';
import { ConversationHistoryManager } from '../managers/conversationHistory.js';
import { MediaResourceManager } from '../resources/mediaResourceManager.js';

// 语音识别管理类 - 解耦版本
export class SpeechRecognitionManager {
    constructor(audioManager) {
        this.audioManager = audioManager;
        this.recognition = null;
        this.isListening = false;
        this.finalTranscript = '';
        this.availableDevices = [];
        
        // 简化的状态管理
        this.recognitionState = {
            isActive: false,
            isInitialized: false,
            hasPermission: false,
            lastError: null
        };
        
        // 性能优化相关
        this.lastUpdateTime = 0;
        this.updateThrottle = 100; // 100ms 节流
        this.maxTranscriptLength = 1000; // 最大转录长度
        this.recognitionTimeout = null;
        this.recognitionTimeoutDuration = 30000; // 30秒超时
        
        this.currentSettings = {
            language: CONFIG.DEFAULT_LANGUAGE,
            sensitivity: CONFIG.DEFAULT_SENSITIVITY,
            autoPunctuation: CONFIG.DEFAULT_AUTO_FEATURES.punctuation,
            autoRead: CONFIG.DEFAULT_AUTO_FEATURES.read,
            saveHistory: CONFIG.DEFAULT_AUTO_FEATURES.saveHistory
        };
        this.onResultCallback = null;
        this.onErrorCallback = null;
        
        // 初始化对话历史管理器
        this.historyManager = new ConversationHistoryManager();
        
        // 初始化对话管理器 - 传递历史管理器以避免重复记录
        this.dialogueManager = new DialogueManager(this.historyManager);
        // 异步初始化对话管理器，但不阻塞构造函数
        this.initDialogueManager().catch(error => {
            console.warn('对话管理器初始化失败，但不影响语音识别功能:', error);
        });
        
        // 初始化媒体资源管理器
        this.mediaResourceManager = new MediaResourceManager();
        this.mediaResourceManager.init();
        
        // 添加对话状态管理
        this.conversationState = {
            isActive: false,
            lastMessageTime: null,
            messageCount: 0,
            sessionId: this.generateSessionId()
        };
        
        // 初始化语音识别
        this.initRecognition();
    }

    // 初始化语音识别 - 简化版本
    initRecognition() {
        try {
            console.log('🔧 开始初始化语音识别...');
            
            // 检查浏览器支持
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRecognition) {
                throw new Error('浏览器不支持语音识别功能');
            }

            this.recognition = new SpeechRecognition();
            this.updateRecognitionSettings();
            this.setupRecognitionEvents();
            
            this.recognitionState.isInitialized = true;
            console.log('✅ 语音识别初始化完成');
            
        } catch (error) {
            console.error('❌ 语音识别初始化失败:', error);
            this.recognitionState.lastError = error.message;
            throw error;
        }
    }

    // 设置语音识别事件 - 解耦版本
    setupRecognitionEvents() {
        if (!this.recognition) return;

        // 识别开始事件
        this.recognition.onstart = () => {
            console.log('🎤 语音识别开始');
            this.isListening = true;
            this.recognitionState.isActive = true;
            this.updateMicButtonState();
            
            if (this.audioManager) {
                this.audioManager.startAudioMonitoring(this.getSelectedDeviceId());
            }
            
            Utils.showStatus('🎤 正在聆听您的声音...', 'success');
            this.showListeningIndicator(true);
            this.setRecognitionTimeout();
            
            // 触发事件
            document.dispatchEvent(new CustomEvent('startRecognition'));
        };

        // 识别结果事件
        this.recognition.onresult = (event) => {
            this.clearRecognitionTimeout();
            
            let interimTranscript = '';
            let finalTranscriptSegment = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscriptSegment += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }

            // 应用自动标点
            if (this.currentSettings.autoPunctuation && finalTranscriptSegment) {
                finalTranscriptSegment = applyAutoPunctuation(finalTranscriptSegment, this.currentSettings.language);
            }

            // 更新转录本
            this.finalTranscript += finalTranscriptSegment;
            if (this.finalTranscript.length > this.maxTranscriptLength) {
                this.finalTranscript = this.finalTranscript.slice(-this.maxTranscriptLength);
            }

            // 更新UI显示
            this.throttledUpdateTranscriptDisplay(interimTranscript, this.finalTranscript);

            // 显示实时识别状态
            if (interimTranscript && this.shouldUpdateStatus()) {
                Utils.showStatus(`🎯 正在识别: "${interimTranscript}"`, 'info');
                this.updateRecognitionProgress(interimTranscript.length);
            }

            // 触发识别结果事件
            document.dispatchEvent(new CustomEvent('recognitionResult', {
                detail: {
                    interimText: interimTranscript,
                    finalText: finalTranscriptSegment,
                    fullTranscript: this.finalTranscript
                }
            }));

            // 调用结果回调
            if (this.onResultCallback) {
                this.onResultCallback(interimTranscript, finalTranscriptSegment);
            }
        };

        // 识别结束事件
        this.recognition.onend = () => {
            console.log('🛑 语音识别结束');
            this.clearRecognitionTimeout();
            this.isListening = false;
            this.recognitionState.isActive = false;
            
            if (this.audioManager) {
                this.audioManager.stopAudioMonitoring();
            }
            
            this.updateMicButtonState();
            this.showListeningIndicator(false);

            // 触发识别结束事件
            document.dispatchEvent(new CustomEvent('endRecognition', {
                detail: {
                    hasResult: !!this.finalTranscript.trim(),
                    transcript: this.finalTranscript
                }
            }));

            // 处理识别结果
            if (this.finalTranscript.trim()) {
                Utils.showStatus('🤖 正在处理您的语音...', 'info');
                this.showProcessingIndicator(true);

                // 添加用户消息到对话
                this.addUserMessage(this.finalTranscript.trim());

                // 生成回复
                this.generateResponse(this.finalTranscript.trim()).catch(error => {
                    console.error('生成回复时出错:', error);
                    Utils.showStatus('生成回复时出错', 'error');
                    this.showProcessingIndicator(false);
                });

                // 清空输入区域
                this.finalTranscript = '';
                this.updateTranscriptDisplay('', '');
                
                // 恢复用户对话框默认提示
                document.dispatchEvent(new CustomEvent('updateUserDialog', {
                    detail: { interimText: '', finalText: '' }
                }));
            } else {
                Utils.showStatus('🎤 麦克风已关闭', 'info');
                
                // 停止GIF动画
                document.dispatchEvent(new CustomEvent('stopGifAnimation'));
                
                // 恢复用户对话框默认提示
                document.dispatchEvent(new CustomEvent('updateUserDialog', {
                    detail: { interimText: '', finalText: '' }
                }));
            }
        };

        // 错误处理事件
        this.recognition.onerror = (event) => {
            console.error('❌ 语音识别错误:', event.error);
            this.clearRecognitionTimeout();
            this.recognitionState.lastError = event.error;
            
            if (this.audioManager) {
                this.audioManager.stopAudioMonitoring();
            }
            
            this.showListeningIndicator(false);
            this.showProcessingIndicator(false);

            let errorMessage = '识别出错: ';
            switch (event.error) {
                case 'not-allowed':
                    errorMessage += '没有麦克风权限，请允许访问';
                    this.recognitionState.hasPermission = false;
                    break;
                case 'no-speech':
                    errorMessage += '未检测到语音，请靠近麦克风并清晰说话';
                    break;
                case 'audio-capture':
                    errorMessage += '无法访问麦克风，请检查设备';
                    break;
                case 'network':
                    errorMessage += '网络连接问题，请检查网络';
                    break;
                case 'service-not-allowed':
                    errorMessage += '语音识别服务不可用';
                    break;
                default:
                    errorMessage += event.error;
            }

            Utils.showStatus(`❌ ${errorMessage}`, 'error');
            this.isListening = false;
            this.recognitionState.isActive = false;
            this.updateMicButtonState();

            // 调用错误回调
            if (this.onErrorCallback) {
                this.onErrorCallback(event.error, errorMessage);
            }
        };
    }

    // 更新识别器设置
    updateRecognitionSettings() {
        if (!this.recognition) return;

        this.recognition.lang = this.currentSettings.language;
        this.recognition.continuous = false; // 非连续模式
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 3;
    }

    // 设置识别超时
    setRecognitionTimeout() {
        this.clearRecognitionTimeout();
        this.recognitionTimeout = setTimeout(() => {
            console.warn('⏰ 语音识别超时，自动停止');
            this.stopRecognition();
            Utils.showStatus('语音识别超时，已自动停止', 'warning');
        }, this.recognitionTimeoutDuration);
    }

    // 清除识别超时
    clearRecognitionTimeout() {
        if (this.recognitionTimeout) {
            clearTimeout(this.recognitionTimeout);
            this.recognitionTimeout = null;
        }
    }

    // 节流更新转录显示
    throttledUpdateTranscriptDisplay(interimText, finalText) {
        const now = Date.now();
        if (now - this.lastUpdateTime >= this.updateThrottle) {
            this.updateTranscriptDisplay(interimText, finalText);
            this.lastUpdateTime = now;
        }
    }

    // 检查是否应该更新状态
    shouldUpdateStatus() {
        const now = Date.now();
        if (now - this.lastUpdateTime >= this.updateThrottle) {
            this.lastUpdateTime = now;
            return true;
        }
        return false;
    }

    // 停止语音识别 - 修复版本
    stopRecognition() {
        console.log('🛑 停止语音识别');
        this.clearRecognitionTimeout();
        
        // 立即重置状态，防止竞态条件
        this.isListening = false;
        this.recognitionState.isActive = false;
        
        // 停止识别对象
        if (this.recognition) {
            try {
                // 无条件停止，不依赖状态检查
                this.recognition.stop();
                console.log('✅ 语音识别已停止');
            } catch (error) {
                console.warn('停止识别时出错:', error);
                // 即使出错也要继续重置状态
            }
        }
        
        // 清空转录本
        this.finalTranscript = '';
        
        // 停止音频监控
        if (this.audioManager) {
            this.audioManager.stopAudioMonitoring();
        }
        
        // 更新UI状态
        this.updateMicButtonState();
        this.showListeningIndicator(false);
        this.showProcessingIndicator(false);
        
        console.log('🔄 语音识别状态已重置');
    }

    // 切换语音识别状态 - 最终修复版本
    async toggleRecognition() {
        console.log('🔄 切换语音识别状态...');
        
        // 更严格的状态检查
        const isCurrentlyListening = this.isListening || this.recognitionState.isActive;
        
        if (isCurrentlyListening) {
            // 停止识别
            console.log('🛑 停止语音识别...');
            this.stopRecognition();
            Utils.showStatus('麦克风已关闭', 'info');
        } else {
            // 开始识别前，先确保完全停止
            console.log('🔄 确保识别完全停止...');
            this.stopRecognition();
            
            // 等待一小段时间确保状态同步
            await new Promise(resolve => setTimeout(resolve, 100));
            
            // 再次检查状态，确保可以安全启动
            if (!this.isListening && !this.recognitionState.isActive) {
                console.log('🎤 开始语音识别...');
                await this.startRecognition();
            } else {
                console.log('⚠️ 状态检查失败，跳过启动');
                Utils.showStatus('语音识别状态异常，请重试', 'warning');
            }
        }
    }

    // 开始语音识别 - 修复版本
    async startRecognition() {
        console.log('🚀 开始语音识别...');
        
        // 更严格的状态检查
        if (this.isListening || this.recognitionState.isActive) {
            console.log('⚠️ 语音识别已经在运行中，先停止再重新开始');
            this.stopRecognition();
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        // 检查初始化状态
        if (!this.recognitionState.isInitialized) {
            console.log('🔄 重新初始化语音识别...');
            try {
                this.initRecognition();
            } catch (error) {
                console.error('初始化语音识别失败:', error);
                Utils.showStatus('语音识别初始化失败', 'error');
                return;
            }
        }
        
        // 检查权限
        if (!this.recognitionState.hasPermission) {
            const hasPermission = await this.checkMicrophonePermission();
            if (!hasPermission) {
                Utils.showStatus('需要麦克风权限才能使用语音功能', 'error');
                return;
            }
        }
        
        // 确保识别对象存在
        if (!this.recognition) {
            try {
                this.initRecognition();
            } catch (error) {
                console.error('初始化语音识别失败:', error);
                Utils.showStatus('语音识别初始化失败', 'error');
                return;
            }
        } else {
            this.updateRecognitionSettings();
        }

        // 重置状态
        this.isListening = false;
        this.recognitionState.isActive = false;
        this.finalTranscript = '';

        try {
            // 启动识别
            this.recognition.start();
            console.log('✅ 语音识别已启动');
        } catch (error) {
            console.error('启动识别失败:', error);
            
            // 如果是重复启动错误，重置状态但不重试
            if (error.name === 'InvalidStateError' && error.message.includes('already started')) {
                console.log('⚠️ 识别已在运行，重置状态并停止重试');
                this.isListening = false;
                this.recognitionState.isActive = false;
                
                // 尝试停止当前识别
                try {
                    this.recognition.stop();
                } catch (stopError) {
                    console.log('停止当前识别失败:', stopError);
                }
                
                // 不进行重试，避免无限递归
                Utils.showStatus('语音识别已在运行中，请稍后再试', 'warning');
            } else {
                Utils.showStatus('启动识别失败，请重试', 'error');
                this.isListening = false;
                this.recognitionState.isActive = false;
            }
        }
    }

    // 检测音频设备
    async detectAudioDevices() {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            this.availableDevices = devices.filter(device => device.kind === 'audioinput');

            // 更新麦克风选择器
            const microphoneSelect = document.getElementById('microphone');
            if (!microphoneSelect) return;

            microphoneSelect.innerHTML = '';

            if (this.availableDevices.length === 0) {
                const option = document.createElement('option');
                option.value = '';
                option.textContent = '未检测到麦克风设备';
                option.disabled = true;
                microphoneSelect.appendChild(option);
                Utils.showStatus('未检测到麦克风设备，请检查硬件连接', 'error');
            } else {
                this.availableDevices.forEach(device => {
                    const option = document.createElement('option');
                    option.value = device.deviceId;
                    option.textContent = device.label || `麦克风 ${microphoneSelect.options.length + 1}`;
                    microphoneSelect.appendChild(option);
                });

                // 如果有默认设备，选中它
                const defaultDevice = this.availableDevices.find(device => device.deviceId === 'default');
                if (defaultDevice) {
                    microphoneSelect.value = defaultDevice.deviceId;
                }
            }
        } catch (err) {
            console.error('设备检测错误:', err);
            Utils.showStatus('无法检测音频设备: ' + err.message, 'error');
            const microphoneSelect = document.getElementById('microphone');
            if (microphoneSelect) {
                microphoneSelect.innerHTML = '<option value="">设备检测失败</option>';
            }
        }
    }

    // 检查麦克风权限
    async checkMicrophonePermission() {
        try {
            const permissionStatus = await navigator.permissions.query({ name: 'microphone' });
            this.handlePermissionStatus(permissionStatus.state);

            // 监听权限变化
            permissionStatus.onchange = () => {
                this.handlePermissionStatus(permissionStatus.state);
            };
            
            return permissionStatus.state === 'granted';
        } catch (error) {
            console.error('权限检查失败:', error);
            return false;
        }
    }

    // 处理权限状态
    handlePermissionStatus(state) {
        console.log('麦克风权限状态:', state);

        switch (state) {
            case 'granted':
                this.recognitionState.hasPermission = true;
                Utils.showStatus('麦克风权限已授予，可以开始使用', 'success');
                this.detectAudioDevices();
                break;
            case 'denied':
                this.recognitionState.hasPermission = false;
                Utils.showStatus('麦克风权限已被拒绝，请在浏览器设置中启用', 'error');
                break;
            case 'prompt':
                this.recognitionState.hasPermission = false;
                Utils.showStatus('请点击麦克风按钮并授予麦克风权限', 'info');
                break;
        }
    }

    // 显示聆听指示器
    showListeningIndicator(show) {
        if (this.uiManager) {
            this.uiManager.showListeningIndicator(show);
        } else {
            // 备用方案：直接操作DOM
            const indicator = document.getElementById('listening-indicator');
            if (indicator) {
                if (show) {
                    indicator.classList.remove('hidden');
                    indicator.innerHTML = `
                        <div class="flex items-center space-x-2">
                            <div class="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                            <span class="text-sm text-gray-600">正在聆听...</span>
                        </div>
                    `;
                } else {
                    indicator.classList.add('hidden');
                }
            }
        }
    }

    // 显示处理指示器
    showProcessingIndicator(show) {
        if (this.uiManager) {
            this.uiManager.showProcessingIndicator(show);
        } else {
            // 备用方案：直接操作DOM
            const indicator = document.getElementById('processing-indicator');
            if (indicator) {
                if (show) {
                    indicator.classList.remove('hidden');
                    indicator.innerHTML = `
                        <div class="flex items-center space-x-2">
                            <div class="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                            <span class="text-sm text-gray-600">正在处理...</span>
                        </div>
                    `;
                } else {
                    indicator.classList.add('hidden');
                }
            }
        }
    }

    // 更新识别进度
    updateRecognitionProgress(length) {
        if (this.uiManager) {
            this.uiManager.updateRecognitionProgress(length);
        }
    }

    // 更新转录显示
    updateTranscriptDisplay(interimText, finalText) {
        if (this.uiManager) {
            this.uiManager.updateTranscriptDisplay(interimText, finalText);
        } else {
            // 备用方案：直接操作DOM
            const userDialog = document.getElementById('user-dialog');
            if (userDialog) {
                if (interimText || finalText) {
                    userDialog.textContent = interimText || finalText;
                    userDialog.classList.remove('text-gray-400');
                    userDialog.classList.add('text-gray-800');
                } else {
                    userDialog.textContent = '点击麦克风开始说话...';
                    userDialog.classList.remove('text-gray-800');
                    userDialog.classList.add('text-gray-400');
                }
            }
        }
    }

    // 更新麦克风按钮状态
    updateMicButtonState() {
        if (this.uiManager) {
            this.uiManager.updateMicButtonState(this.isListening);
        } else {
            // 备用方案：直接操作DOM
            const micButton = document.getElementById('mic-button');
            if (micButton) {
                if (this.isListening) {
                    micButton.classList.add('recording');
                    micButton.innerHTML = '<i class="fas fa-stop"></i>';
                } else {
                    micButton.classList.remove('recording');
                    micButton.innerHTML = '<i class="fas fa-microphone"></i>';
                }
            }
        }
    }

    // 添加用户消息
    addUserMessage(text) {
        try {
            // 统一使用historyManager记录，避免重复
            if (this.historyManager && typeof this.historyManager.addMessage === 'function') {
                this.historyManager.addMessage('user', text);
                console.log('✅ 用户消息已添加到历史记录');
            } else {
                console.warn('⚠️ 历史管理器未初始化或addMessage方法不存在');
            }
            
            // 触发事件
            document.dispatchEvent(new CustomEvent('userMessageAdded', {
                detail: { text: text }
            }));
        } catch (error) {
            console.error('添加用户消息时出错:', error);
            // 即使出错也不影响语音识别流程
        }
    }

    // 生成回复
    async generateResponse(userMessage) {
        try {
            console.log('🤖 生成AI回复...');
            
            if (this.dialogueManager) {
                const response = await this.dialogueManager.generateResponse(userMessage);
                
                // 添加AI回复到历史 - 统一使用historyManager
                this.addAssistantMessage(response);
                
                // 语音合成（简化版本）
                if (this.currentSettings.autoRead) {
                    this.speakText(response);
                }
                
                return response;
            } else {
                throw new Error('对话管理器未初始化');
            }
        } catch (error) {
            console.error('生成回复失败:', error);
            throw error;
        }
    }

    // 检测媒体类型
    detectMediaType(userMessage) {
        const mediaKeywords = {
            image: ['图片', '照片', '图像', '画', '生成图片', '创建图片'],
            video: ['视频', '录像', '动画', '生成视频', '创建视频']
        };

        for (const [type, keywords] of Object.entries(mediaKeywords)) {
            if (keywords.some(keyword => userMessage.includes(keyword))) {
                return type;
            }
        }
        return null;
    }

    // 检查是否为图片生成请求
    isImageGenerationRequest(userMessage) {
        return this.detectMediaType(userMessage) === 'image';
    }

    // 检查是否为视频生成请求
    isVideoGenerationRequest(userMessage) {
        return this.detectMediaType(userMessage) === 'video';
    }

    // 获取随机图片类型
    getRandomImageType() {
        const imageTypes = Object.keys(MEDIA_RESOURCES.images);
        return imageTypes[Math.floor(Math.random() * imageTypes.length)];
    }

    // 获取随机视频类型
    getRandomVideoType() {
        const videoTypes = Object.keys(MEDIA_RESOURCES.videos);
        return videoTypes[Math.floor(Math.random() * videoTypes.length)];
    }

    // 显示媒体
    displayMedia(mediaInfo) {
        if (this.mediaResourceManager) {
            this.mediaResourceManager.displayMedia(mediaInfo);
        }
    }

    // 生成媒体URL
    generateMediaUrl(mediaInfo) {
        return this.mediaResourceManager ? this.mediaResourceManager.generateMediaUrl(mediaInfo) : '';
    }

    // 生成媒体链接文本
    generateMediaLinkText(mediaInfo, mediaUrl) {
        return this.mediaResourceManager ? this.mediaResourceManager.generateMediaLinkText(mediaInfo, mediaUrl) : '';
    }

    // 添加助手消息
    addAssistantMessage(text, delay = 0) {
        setTimeout(() => {
            try {
                if (this.historyManager && typeof this.historyManager.addMessage === 'function') {
                    this.historyManager.addMessage('assistant', text);
                    console.log('✅ 助手消息已添加到历史记录');
                } else {
                    console.warn('⚠️ 历史管理器未初始化或addMessage方法不存在');
                }
                
                // 触发事件
                document.dispatchEvent(new CustomEvent('assistantMessageAdded', {
                    detail: { text: text }
                }));
            } catch (error) {
                console.error('添加助手消息时出错:', error);
                // 即使出错也不影响语音识别流程
            }
        }, delay);
    }

    // 在头像上显示对话框
    showDialogOverAvatar(text, delay = 0) {
        setTimeout(() => {
            if (this.uiManager) {
                this.uiManager.showDialogOverAvatar(text);
            }
        }, delay);
    }

    // 语音合成 - 简化版本
    speakText(text) {
        console.log('🔊 开始语音合成:', text.substring(0, 50) + '...');
        
        if (!('speechSynthesis' in window)) {
            console.warn('⚠️ 浏览器不支持语音合成');
            return;
        }
        
        if (!this.currentSettings.autoRead) {
            console.log('⚠️ 自动朗读已关闭');
            return;
        }
        
        this.createAndSpeakUtterance(text);
    }

    // 创建并播放语音 - 使用自然语音合成
    async createAndSpeakUtterance(text) {
        try {
            console.log('🎤 开始自然语音合成...');
            
            // 优先使用自然语音合成系统
            if (window.naturalSpeechSynthesis) {
                console.log('✅ 使用自然语音合成系统');
                await window.naturalSpeechSynthesis.speak(text);
                return;
            }
            
            // 备用方案：使用传统语音合成
            console.log('⚠️ 使用传统语音合成作为备用方案');
            
            // 取消当前语音
            if (window.speechSynthesis.speaking) {
                window.speechSynthesis.cancel();
            }
            
            const utterance = new SpeechSynthesisUtterance(text);
            
            // 设置更自然的语音参数
            utterance.lang = this.currentSettings.language;
            utterance.rate = 0.85;  // 稍慢一些，更自然
            utterance.pitch = 1.0;
            utterance.volume = 0.9; // 适中音量
            
            // 设置语音
            const voices = window.speechSynthesis.getVoices();
            if (voices.length > 0) {
                const chineseVoices = voices.filter(voice => 
                    voice.lang.includes('zh') || voice.lang.includes('cmn')
                );
                
                if (chineseVoices.length > 0) {
                    // 优先选择自然语音
                    const naturalVoice = chineseVoices.find(voice =>
                        voice.name.toLowerCase().includes('natural') ||
                        voice.name.toLowerCase().includes('online') ||
                        voice.name.toLowerCase().includes('premium')
                    );
                    
                    if (naturalVoice) {
                        utterance.voice = naturalVoice;
                        console.log(`✅ 使用自然语音: ${naturalVoice.name}`);
                    } else {
                        utterance.voice = chineseVoices[0];
                        console.log(`✅ 使用中文语音: ${chineseVoices[0].name}`);
                    }
                }
            }
            
            // 设置事件监听
            utterance.onstart = () => {
                console.log('🎵 语音合成开始');
            };
            
            utterance.onend = () => {
                console.log('🎵 语音合成结束');
            };
            
            utterance.onerror = (event) => {
                console.error('❌ 语音合成错误:', event.error);
            };
            
            // 开始播放
            window.speechSynthesis.speak(utterance);
            console.log('✅ 语音合成已启动');
            
        } catch (error) {
            console.error('❌ 语音合成失败:', error);
        }
    }

    // 获取选中的设备ID
    getSelectedDeviceId() {
        const microphoneSelect = document.getElementById('microphone');
        return microphoneSelect ? microphoneSelect.value : 'default';
    }

    // 更新设置
    updateSettings(settings) {
        Object.assign(this.currentSettings, settings);
        if (this.recognition) {
            this.updateRecognitionSettings();
        }
    }

    // 设置回调
    setCallbacks(onResult, onError) {
        this.onResultCallback = onResult;
        this.onErrorCallback = onError;
    }

    // 清理资源
    dispose() {
        this.stopRecognition();
        if (this.recognition) {
            this.recognition = null;
        }
        this.clearRecognitionTimeout();
    }

    // 初始化对话管理器
    async initDialogueManager() {
        try {
            if (this.dialogueManager && typeof this.dialogueManager.init === 'function') {
                await this.dialogueManager.init();
                console.log('✅ 对话管理器初始化完成');
            } else {
                console.warn('⚠️ 对话管理器未初始化或init方法不存在');
            }
        } catch (error) {
            console.error('❌ 对话管理器初始化失败:', error);
            // 即使初始化失败，也不影响语音识别功能
        }
    }

    // 生成会话ID
    generateSessionId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // 获取对话上下文
    getConversationContext() {
        if (this.historyManager) {
            return this.historyManager.getRecentMessages(5);
        }
        return [];
    }

    // 获取识别状态
    getRecognitionStatus() {
        return {
            isListening: this.isListening,
            isInitialized: this.recognitionState.isInitialized,
            hasPermission: this.recognitionState.hasPermission,
            lastError: this.recognitionState.lastError,
            availableDevices: this.availableDevices.length,
            dialogueManagerReady: this.dialogueManager && this.dialogueManager.isInitialized
        };
    }

    // 检查对话管理器是否就绪
    isDialogueManagerReady() {
        return this.dialogueManager && this.dialogueManager.isInitialized;
    }

    // 等待对话管理器初始化完成
    async waitForDialogueManager(timeout = 5000) {
        if (this.isDialogueManagerReady()) {
            return true;
        }

        const startTime = Date.now();
        while (Date.now() - startTime < timeout) {
            if (this.isDialogueManagerReady()) {
                return true;
            }
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        console.warn('对话管理器初始化超时');
        return false;
    }
} 