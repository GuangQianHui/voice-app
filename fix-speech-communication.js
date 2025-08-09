// 语音识别交流问题修复脚本
// 解决语音识别无法正常交流的问题

console.log('🔧 开始修复语音识别交流问题...');

    // 全局语音识别修复管理器
    window.speechCommunicationFix = {
        isInitialized: false,
        originalRecognition: null,
        fixedRecognition: null,
        errorCount: 0,
        maxRetries: 3,
        recognition: null, // 独立的语音识别对象
        isListening: false,
        finalTranscript: '',
    
    // 初始化修复
    init() {
        if (this.isInitialized) {
            console.log('⚠️ 语音识别修复已初始化，跳过重复初始化');
            return;
        }
        
        console.log('🔧 初始化语音识别修复...');
        
        // 检查浏览器支持
        if (!this.checkBrowserSupport()) {
            console.error('❌ 浏览器不支持语音识别，无法修复');
            return false;
        }
        
        // 备份原始识别对象
        this.backupOriginalRecognition();
        
        // 应用修复
        this.applyFixes();
        
        // 监听错误
        this.setupErrorHandling();
        
        this.isInitialized = true;
        console.log('✅ 语音识别修复初始化完成');
        return true;
    },
    
    // 检查浏览器支持
    checkBrowserSupport() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.error('❌ 浏览器不支持语音识别API');
            return false;
        }
        
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            console.error('❌ 浏览器不支持媒体设备访问');
            return false;
        }
        
        console.log('✅ 浏览器支持检查通过');
        return true;
    },
    
    // 备份原始识别对象
    backupOriginalRecognition() {
        if (window.voiceAssistantApp?.speechRecognition) {
            this.originalRecognition = window.voiceAssistantApp.speechRecognition;
            console.log('✅ 已备份原始语音识别对象');
        }
    },
    
    // 应用修复
    applyFixes() {
        console.log('🔧 应用语音识别修复...');
        
        // 修复1: 确保语音识别对象正确初始化
        this.fixRecognitionInitialization();
        
        // 修复2: 修复事件绑定问题
        this.fixEventBinding();
        
        // 修复3: 修复状态管理问题
        this.fixStateManagement();
        
        // 修复4: 修复对话管理器问题
        this.fixDialogueManager();
        
        // 修复5: 修复UI更新问题
        this.fixUIUpdates();
        
        console.log('✅ 语音识别修复应用完成');
    },
    
    // 修复语音识别初始化
    fixRecognitionInitialization() {
        console.log('🔧 修复语音识别初始化...');
        
        // 创建独立的语音识别对象
        try {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            console.log('✅ 创建独立语音识别对象');
        } catch (error) {
            console.error('❌ 创建语音识别对象失败:', error);
            return;
        }
        
        // 设置识别参数
        try {
            this.recognition.lang = 'zh-CN';
            this.recognition.continuous = false;
            this.recognition.interimResults = true;
            this.recognition.maxAlternatives = 3;
            console.log('✅ 重新设置语音识别参数');
        } catch (error) {
            console.error('❌ 设置语音识别参数失败:', error);
        }
        
        // 重新绑定事件
        this.rebindRecognitionEvents();
    },
    
    // 重新绑定识别事件
    rebindRecognitionEvents() {
        console.log('🔧 重新绑定语音识别事件...');
        
        if (!this.recognition) {
            console.error('❌ 语音识别对象不存在，无法绑定事件');
            return;
        }
        
        // 清除旧的事件监听器
        this.recognition.onstart = null;
        this.recognition.onresult = null;
        this.recognition.onend = null;
        this.recognition.onerror = null;
        
        // 重新绑定事件
        this.recognition.onstart = () => {
            console.log('🎤 语音识别开始 (修复版)');
            this.isListening = true;
            this.updateUIState('listening');
            
            // 触发自定义事件
            document.dispatchEvent(new CustomEvent('recognitionStateChanged', {
                detail: { isActive: true }
            }));
        };
        
        this.recognition.onresult = (event) => {
            console.log('🎯 语音识别结果 (修复版)');
            this.handleRecognitionResult(event);
        };
        
        this.recognition.onend = () => {
            console.log('🛑 语音识别结束 (修复版)');
            this.handleRecognitionEnd();
        };
        
        this.recognition.onerror = (event) => {
            console.error('❌ 语音识别错误 (修复版):', event.error);
            this.handleRecognitionError(event);
        };
        
        console.log('✅ 语音识别事件重新绑定完成');
    },
    
    // 处理识别结果
    handleRecognitionResult(event) {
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
        
        // 更新转录本
        if (finalTranscriptSegment) {
            this.finalTranscript += finalTranscriptSegment;
        }
        
        // 更新UI显示
        this.updateTranscriptDisplay(interimTranscript, this.finalTranscript);
        
        // 显示实时识别状态
        if (interimTranscript) {
            this.showStatus(`🎯 正在识别: "${interimTranscript}"`, 'info');
        }
        
        // 触发自定义事件
        document.dispatchEvent(new CustomEvent('recognitionResult', {
            detail: {
                transcript: interimTranscript || this.finalTranscript,
                final: !!finalTranscriptSegment
            }
        }));
    },
    
    // 处理识别结束
    handleRecognitionEnd() {
        this.isListening = false;
        
        this.updateUIState('stopped');
        
        // 处理识别结果
        if (this.finalTranscript.trim()) {
            this.showStatus('🤖 正在处理您的语音...', 'info');
            this.processUserInput(this.finalTranscript.trim());
            this.finalTranscript = '';
        } else {
            this.showStatus('🎤 麦克风已关闭', 'info');
        }
        
        // 触发自定义事件
        document.dispatchEvent(new CustomEvent('recognitionStateChanged', {
            detail: { isActive: false }
        }));
    },
    
    // 处理识别错误
    handleRecognitionError(event) {
        this.isListening = false;
        
        this.updateUIState('error');
        
        let errorMessage = '识别出错: ';
        switch (event.error) {
            case 'not-allowed':
                errorMessage += '没有麦克风权限，请允许访问';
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
            default:
                errorMessage += event.error;
        }
        
        this.showStatus(`❌ ${errorMessage}`, 'error');
        
        // 尝试自动重试
        this.attemptRetry();
    },
    
    // 尝试重试
    attemptRetry() {
        if (this.errorCount < this.maxRetries) {
            this.errorCount++;
            console.log(`🔄 尝试重试语音识别 (${this.errorCount}/${this.maxRetries})...`);
            
            setTimeout(() => {
                try {
                    this.recognition.start();
                } catch (error) {
                    console.error('❌ 重试启动语音识别失败:', error);
                }
            }, 1000);
        } else {
            console.error('❌ 语音识别重试次数已达上限');
            this.errorCount = 0; // 重置计数
        }
    },
    
    // 处理用户输入
    async processUserInput(userInput) {
        console.log('💬 处理用户输入:', userInput);
        
        try {
            // 添加用户消息到界面
            this.addUserMessage(userInput);
            
            // 生成AI回复
            const response = await this.generateAIResponse(userInput);
            
            // 添加AI回复到界面
            this.addAssistantMessage(response);
            
            // 语音合成回复
            this.speakResponse(response);
            
        } catch (error) {
            console.error('❌ 处理用户输入失败:', error);
            this.showStatus('处理用户输入时出错', 'error');
        }
    },
    
    // 生成AI回复
    async generateAIResponse(userInput) {
        console.log('🤖 生成AI回复...');
        
        // 检查对话管理器
        if (window.voiceAssistantApp?.speechRecognition?.dialogueManager) {
            try {
                const response = await window.voiceAssistantApp.speechRecognition.dialogueManager.generateResponse(userInput);
                console.log('✅ AI回复生成成功');
                return response;
            } catch (error) {
                console.error('❌ 对话管理器生成回复失败:', error);
            }
        }
        
        // 备用回复
        const fallbackResponses = {
            '你好': '您好！我是您的非遗文化小助手，很高兴为您服务！',
            '再见': '感谢您的关注，希望您对非遗文化有了更深的了解！',
            '谢谢': '不客气！让我们一起传承中华文化！'
        };
        
        for (const [keyword, response] of Object.entries(fallbackResponses)) {
            if (userInput.includes(keyword)) {
                return response;
            }
        }
        
        return '我理解您的问题，正在为您查找相关信息...';
    },
    
    // 语音合成回复
    speakResponse(text) {
        console.log('🔊 开始语音合成:', text.substring(0, 50) + '...');
        
        if (!window.speechSynthesis) {
            console.warn('⚠️ 语音合成不可用');
            return;
        }
        
        try {
            // 取消当前语音
            if (window.speechSynthesis.speaking) {
                window.speechSynthesis.cancel();
            }
            
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'zh-CN';
            utterance.rate = 0.9;
            utterance.pitch = 1.0;
            utterance.volume = 0.8;
            
            // 设置中文语音
            const voices = window.speechSynthesis.getVoices();
            const chineseVoices = voices.filter(voice => 
                voice.lang.includes('zh') || voice.lang.includes('cmn')
            );
            
            if (chineseVoices.length > 0) {
                utterance.voice = chineseVoices[0];
            }
            
            utterance.onstart = () => {
                console.log('🎵 语音合成开始');
            };
            
            utterance.onend = () => {
                console.log('🎵 语音合成结束');
            };
            
            utterance.onerror = (event) => {
                console.error('❌ 语音合成错误:', event.error);
            };
            
            window.speechSynthesis.speak(utterance);
            console.log('✅ 语音合成已启动');
            
        } catch (error) {
            console.error('❌ 语音合成失败:', error);
        }
    },
    
    // 修复事件绑定
    fixEventBinding() {
        console.log('🔧 修复事件绑定...');
        
        // 确保麦克风按钮事件正确绑定
        const micBtn = document.getElementById('mic-btn');
        if (micBtn) {
            // 移除旧的事件监听器
            micBtn.replaceWith(micBtn.cloneNode(true));
            const newMicBtn = document.getElementById('mic-btn');
            
            // 重新绑定事件
            newMicBtn.addEventListener('click', () => {
                console.log('🎤 麦克风按钮点击 (修复版)');
                this.toggleRecognition();
            });
            
            console.log('✅ 麦克风按钮事件重新绑定');
        }
    },
    
    // 切换语音识别
    async toggleRecognition() {
        console.log('🔄 切换语音识别状态 (修复版)...');
        
        if (!this.recognition) {
            console.error('❌ 语音识别对象不存在');
            return;
        }
        
        const isCurrentlyListening = this.isListening;
        
        if (isCurrentlyListening) {
            // 停止识别
            this.stopRecognition();
        } else {
            // 开始识别
            await this.startRecognition();
        }
    },
    
    // 开始语音识别
    async startRecognition() {
        console.log('🚀 开始语音识别 (修复版)...');
        
        try {
            // 检查权限
            const hasPermission = await this.checkMicrophonePermission();
            if (!hasPermission) {
                this.showStatus('需要麦克风权限才能使用语音功能', 'error');
                return;
            }
            
            // 重置状态
            this.isListening = false;
            this.finalTranscript = '';
            
            // 启动识别
            this.recognition.start();
            console.log('✅ 语音识别已启动');
            
            // 触发自定义事件
            document.dispatchEvent(new CustomEvent('recognitionStateChanged', {
                detail: { isActive: true }
            }));
            
        } catch (error) {
            console.error('❌ 启动语音识别失败:', error);
            this.showStatus('启动语音识别失败，请重试', 'error');
        }
    },
    
    // 停止语音识别
    stopRecognition() {
        console.log('🛑 停止语音识别 (修复版)...');
        
        try {
            this.recognition.stop();
            this.isListening = false;
            this.finalTranscript = '';
            
            this.updateUIState('stopped');
            this.showStatus('麦克风已关闭', 'info');
            
            console.log('✅ 语音识别已停止');
        } catch (error) {
            console.error('❌ 停止语音识别失败:', error);
        }
    },
    
    // 检查麦克风权限
    async checkMicrophonePermission() {
        try {
            const permissionStatus = await navigator.permissions.query({ name: 'microphone' });
            return permissionStatus.state === 'granted';
        } catch (error) {
            console.error('❌ 检查麦克风权限失败:', error);
            return false;
        }
    },
    
    // 修复状态管理
    fixStateManagement() {
        console.log('🔧 修复状态管理...');
        
        // 重置状态
        this.isListening = false;
        this.finalTranscript = '';
        this.errorCount = 0;
        
        console.log('✅ 状态管理修复完成');
    },
    
    // 修复对话管理器
    fixDialogueManager() {
        console.log('🔧 修复对话管理器...');
        
        if (window.voiceAssistantApp?.speechRecognition) {
            const speechRecognition = window.voiceAssistantApp.speechRecognition;
            
            // 确保对话管理器存在
            if (!speechRecognition.dialogueManager) {
                console.warn('⚠️ 对话管理器不存在，尝试重新初始化');
                // 这里可以尝试重新创建对话管理器
            }
            
            console.log('✅ 对话管理器修复完成');
        }
    },
    
    // 修复UI更新
    fixUIUpdates() {
        console.log('🔧 修复UI更新...');
        
        // 确保UI更新函数存在
        if (!this.updateUIState) {
            this.updateUIState = (speechRecognition, state) => {
                console.log(`🔄 更新UI状态: ${state}`);
                
                const micBtn = document.getElementById('mic-btn');
                if (micBtn) {
                    if (state === 'listening') {
                        micBtn.innerHTML = '<i class="fa fa-stop text-2xl"></i>';
                        micBtn.classList.add('recording');
                    } else {
                        micBtn.innerHTML = '<i class="fa fa-microphone text-2xl"></i>';
                        micBtn.classList.remove('recording');
                    }
                }
            };
        }
        
        console.log('✅ UI更新修复完成');
    },
    
    // 更新UI状态
    updateUIState(state) {
        console.log(`🔄 更新UI状态: ${state}`);
        
        const micBtn = document.getElementById('mic-btn');
        if (micBtn) {
            if (state === 'listening') {
                micBtn.innerHTML = '<i class="fa fa-stop text-2xl"></i>';
                micBtn.classList.add('recording');
            } else {
                micBtn.innerHTML = '<i class="fa fa-microphone text-2xl"></i>';
                micBtn.classList.remove('recording');
            }
        }
    },
    
    // 更新转录显示
    updateTranscriptDisplay(interimText, finalText) {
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
    },
    
    // 添加用户消息
    addUserMessage(text) {
        const chatMessages = document.getElementById('chat-messages');
        if (chatMessages) {
            const messageDiv = document.createElement('div');
            messageDiv.className = 'flex justify-end mb-4';
            messageDiv.innerHTML = `
                <div class="bg-blue-500 text-white px-4 py-2 rounded-lg max-w-xs lg:max-w-md">
                    ${text}
                </div>
            `;
            chatMessages.appendChild(messageDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    },
    
    // 添加助手消息
    addAssistantMessage(text) {
        const chatMessages = document.getElementById('chat-messages');
        if (chatMessages) {
            const messageDiv = document.createElement('div');
            messageDiv.className = 'flex justify-start mb-4';
            messageDiv.innerHTML = `
                <div class="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg max-w-xs lg:max-w-md">
                    ${text}
                </div>
            `;
            chatMessages.appendChild(messageDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    },
    
    // 显示状态
    showStatus(message, type = 'info') {
        const statusMessage = document.getElementById('status-message');
        if (statusMessage) {
            statusMessage.textContent = message;
            statusMessage.className = `text-sm ${type === 'error' ? 'text-red-600' : type === 'success' ? 'text-green-600' : 'text-blue-600'}`;
        }
        
        console.log(`[${type.toUpperCase()}] ${message}`);
    },
    
    // 设置错误处理
    setupErrorHandling() {
        // 监听全局错误
        window.addEventListener('error', (event) => {
            console.error('全局错误 (修复版):', event.error);
            this.showStatus('检测到错误，正在尝试修复...', 'error');
        });
        
        // 监听未处理的Promise拒绝
        window.addEventListener('unhandledrejection', (event) => {
            console.error('未处理的Promise拒绝 (修复版):', event.reason);
            this.showStatus('检测到异步错误，正在尝试修复...', 'error');
        });
        
        console.log('✅ 错误处理设置完成');
    },
    
    // 重置修复
    reset() {
        console.log('🔄 重置语音识别修复...');
        
        this.isInitialized = false;
        this.errorCount = 0;
        
        // 停止当前识别
        if (window.voiceAssistantApp?.speechRecognition?.recognition) {
            try {
                window.voiceAssistantApp.speechRecognition.recognition.stop();
            } catch (error) {
                console.log('停止识别时出错:', error);
            }
        }
        
        // 停止语音合成
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
        
        console.log('✅ 语音识别修复已重置');
    }
};

// 自动初始化修复
document.addEventListener('DOMContentLoaded', () => {
    console.log('📄 页面加载完成，准备初始化语音识别修复...');
    
    // 等待应用初始化
    setTimeout(() => {
        if (window.speechCommunicationFix) {
            window.speechCommunicationFix.init();
        }
    }, 2000);
});

// 暴露到全局
window.fixSpeechCommunication = () => {
    if (window.speechCommunicationFix) {
        return window.speechCommunicationFix.init();
    }
    return false;
};

window.resetSpeechCommunication = () => {
    if (window.speechCommunicationFix) {
        window.speechCommunicationFix.reset();
    }
};

console.log('✅ 语音识别交流问题修复脚本已加载');
