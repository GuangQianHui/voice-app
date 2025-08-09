// 语音冲突避免修复脚本
// 功能：当用户开始说话时，AI停止说话，避免语音冲突

console.log('🎤 加载语音冲突避免修复脚本...');

// 全局语音状态管理
window.speechConflictManager = {
    isUserSpeaking: false,
    isAISpeaking: false,
    userSpeechStartTime: null,
    aiSpeechStartTime: null,
    
    // 初始化
    init() {
        console.log('🔧 初始化语音冲突管理器...');
        this.setupSpeechMonitoring();
        this.setupConflictResolution();
        console.log('✅ 语音冲突管理器初始化完成');
    },
    
    // 设置语音监控
    setupSpeechMonitoring() {
        // 监控用户语音识别开始
        document.addEventListener('recognitionStart', () => {
            this.onUserSpeechStart();
        });
        
        // 监控用户语音识别结束
        document.addEventListener('recognitionEnd', () => {
            this.onUserSpeechEnd();
        });
        
        // 监控AI语音合成开始
        document.addEventListener('speechStart', () => {
            this.onAISpeechStart();
        });
        
        // 监控AI语音合成结束
        document.addEventListener('speechEnd', () => {
            this.onAISpeechEnd();
        });
        
        console.log('📡 语音监控已设置');
    },
    
    // 设置冲突解决机制
    setupConflictResolution() {
        // 重写语音合成方法，添加冲突检测
        this.overrideSpeechSynthesis();
        
        // 重写语音识别方法，添加冲突检测
        this.overrideSpeechRecognition();
        
        console.log('🛡️ 冲突解决机制已设置');
    },
    
    // 重写语音合成方法
    overrideSpeechSynthesis() {
        if (!window.speechSynthesis) {
            console.warn('⚠️ 浏览器不支持语音合成');
            return;
        }
        
        // 保存原始方法
        const originalSpeak = window.speechSynthesis.speak;
        const originalCancel = window.speechSynthesis.cancel;
        
        // 重写speak方法
        window.speechSynthesis.speak = (utterance) => {
            // 检查用户是否正在说话
            if (this.isUserSpeaking) {
                console.log('⚠️ 检测到用户正在说话，延迟AI语音合成');
                this.delayAISpeech(utterance, 2000); // 延迟2秒
                return;
            }
            
            // 记录AI开始说话
            this.onAISpeechStart();
            
            // 设置语音结束事件
            utterance.onend = () => {
                this.onAISpeechEnd();
                if (utterance._originalOnEnd) {
                    utterance._originalOnEnd();
                }
            };
            
            // 设置语音错误事件
            utterance.onerror = (event) => {
                console.error('❌ AI语音合成错误:', event.error);
                this.onAISpeechEnd();
                if (utterance._originalOnError) {
                    utterance._originalOnError(event);
                }
            };
            
            // 调用原始方法
            return originalSpeak.call(window.speechSynthesis, utterance);
        };
        
        // 重写cancel方法
        window.speechSynthesis.cancel = () => {
            this.onAISpeechEnd();
            return originalCancel.call(window.speechSynthesis);
        };
        
        console.log('✅ 语音合成方法已重写');
    },
    
    // 重写语音识别方法
    overrideSpeechRecognition() {
        // 查找语音识别管理器
        const findSpeechRecognitionManager = () => {
            if (window.voiceAssistantApp && window.voiceAssistantApp.speechRecognition) {
                return window.voiceAssistantApp.speechRecognition;
            }
            if (window.dialoguePageManager && window.dialoguePageManager.speechRecognition) {
                return window.dialoguePageManager.speechRecognition;
            }
            return null;
        };
        
        // 等待语音识别管理器初始化
        const waitForSpeechRecognition = () => {
            const manager = findSpeechRecognitionManager();
            if (manager) {
                this.overrideSpeechRecognitionManager(manager);
            } else {
                setTimeout(waitForSpeechRecognition, 100);
            }
        };
        
        waitForSpeechRecognition();
    },
    
    // 重写语音识别管理器
    overrideSpeechRecognitionManager(manager) {
        // 保存原始方法
        const originalStartRecognition = manager.startRecognition;
        const originalStopRecognition = manager.stopRecognition;
        const originalToggleRecognition = manager.toggleRecognition;
        
        // 重写开始识别方法
        manager.startRecognition = async function() {
            // 检查AI是否正在说话
            if (window.speechConflictManager.isAISpeaking) {
                console.log('⚠️ 检测到AI正在说话，停止AI语音后开始识别');
                window.speechSynthesis.cancel();
                
                // 等待AI语音完全停止
                await new Promise(resolve => {
                    const checkInterval = setInterval(() => {
                        if (!window.speechSynthesis.speaking) {
                            clearInterval(checkInterval);
                            resolve();
                        }
                    }, 100);
                });
            }
            
            // 记录用户开始说话
            window.speechConflictManager.onUserSpeechStart();
            
            // 调用原始方法
            return originalStartRecognition.call(this);
        };
        
        // 重写停止识别方法
        manager.stopRecognition = function() {
            // 记录用户停止说话
            window.speechConflictManager.onUserSpeechEnd();
            
            // 调用原始方法
            return originalStopRecognition.call(this);
        };
        
        // 重写切换识别方法
        manager.toggleRecognition = async function() {
            const isCurrentlyListening = this.isListening || this.recognitionState.isActive;
            
            if (isCurrentlyListening) {
                // 停止识别
                return originalStopRecognition.call(this);
            } else {
                // 开始识别前检查AI状态
                if (window.speechConflictManager.isAISpeaking) {
                    console.log('⚠️ AI正在说话，先停止AI语音');
                    window.speechSynthesis.cancel();
                    
                    // 等待AI语音停止
                    await new Promise(resolve => {
                        const checkInterval = setInterval(() => {
                            if (!window.speechSynthesis.speaking) {
                                clearInterval(checkInterval);
                                resolve();
                            }
                        }, 100);
                    });
                }
                
                // 记录用户开始说话
                window.speechConflictManager.onUserSpeechStart();
                
                // 调用原始方法
                return originalToggleRecognition.call(this);
            }
        };
        
        console.log('✅ 语音识别管理器已重写');
    },
    
    // 用户开始说话
    onUserSpeechStart() {
        console.log('👤 用户开始说话');
        this.isUserSpeaking = true;
        this.userSpeechStartTime = Date.now();
        
        // 如果AI正在说话，立即停止
        if (this.isAISpeaking) {
            console.log('🛑 用户开始说话，停止AI语音');
            window.speechSynthesis.cancel();
        }
        
        // 触发事件
        document.dispatchEvent(new CustomEvent('userSpeechStart'));
    },
    
    // 用户停止说话
    onUserSpeechEnd() {
        console.log('👤 用户停止说话');
        this.isUserSpeaking = false;
        this.userSpeechStartTime = null;
        
        // 触发事件
        document.dispatchEvent(new CustomEvent('userSpeechEnd'));
    },
    
    // AI开始说话
    onAISpeechStart() {
        console.log('🤖 AI开始说话');
        this.isAISpeaking = true;
        this.aiSpeechStartTime = Date.now();
        
        // 触发事件
        document.dispatchEvent(new CustomEvent('aiSpeechStart'));
    },
    
    // AI停止说话
    onAISpeechEnd() {
        console.log('🤖 AI停止说话');
        this.isAISpeaking = false;
        this.aiSpeechStartTime = null;
        
        // 触发事件
        document.dispatchEvent(new CustomEvent('aiSpeechEnd'));
    },
    
    // 延迟AI语音
    delayAISpeech(utterance, delay) {
        console.log(`⏰ 延迟AI语音 ${delay}ms`);
        
        setTimeout(() => {
            // 再次检查用户是否还在说话
            if (!this.isUserSpeaking) {
                console.log('✅ 延迟结束，开始AI语音');
                this.onAISpeechStart();
                window.speechSynthesis.speak(utterance);
            } else {
                console.log('⚠️ 用户仍在说话，继续延迟');
                this.delayAISpeech(utterance, delay);
            }
        }, delay);
    },
    
    // 获取当前状态
    getStatus() {
        return {
            isUserSpeaking: this.isUserSpeaking,
            isAISpeaking: this.isAISpeaking,
            userSpeechDuration: this.userSpeechStartTime ? Date.now() - this.userSpeechStartTime : 0,
            aiSpeechDuration: this.aiSpeechStartTime ? Date.now() - this.aiSpeechStartTime : 0
        };
    },
    
    // 强制停止所有语音
    forceStopAllSpeech() {
        console.log('🛑 强制停止所有语音');
        
        // 停止AI语音
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
        
        // 重置状态
        this.isUserSpeaking = false;
        this.isAISpeaking = false;
        this.userSpeechStartTime = null;
        this.aiSpeechStartTime = null;
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    // 延迟初始化，确保其他组件已加载
    setTimeout(() => {
        window.speechConflictManager.init();
    }, 1000);
});

// 添加状态显示功能
function showSpeechConflictStatus() {
    const status = window.speechConflictManager.getStatus();
    console.log('📊 语音冲突状态:', status);
    
    // 创建状态显示元素
    let statusElement = document.getElementById('speech-conflict-status');
    if (!statusElement) {
        statusElement = document.createElement('div');
        statusElement.id = 'speech-conflict-status';
        statusElement.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 10px;
            border-radius: 5px;
            font-size: 12px;
            z-index: 1000;
            font-family: monospace;
        `;
        document.body.appendChild(statusElement);
    }
    
    statusElement.innerHTML = `
        <div>🎤 语音冲突状态</div>
        <div>👤 用户: ${status.isUserSpeaking ? '说话中' : '安静'}</div>
        <div>🤖 AI: ${status.isAISpeaking ? '说话中' : '安静'}</div>
        <div>⏱️ 用户时长: ${status.userSpeechDuration}ms</div>
        <div>⏱️ AI时长: ${status.aiSpeechDuration}ms</div>
    `;
}

// 导出到全局
window.showSpeechConflictStatus = showSpeechConflictStatus;

console.log('✅ 语音冲突避免修复脚本加载完成');
