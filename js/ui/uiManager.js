import { CONFIG, LANGUAGE_OPTIONS, VOICE_TYPE_OPTIONS } from '../data/config.js';
import { Utils } from '../utils/index.js';

// UI管理类
export class UIManager {
    constructor() {
        this.elements = {};
        this.panels = {};
        this.isInitialized = false;
        
        // 性能优化相关
        this.lastAudioUpdate = 0;
        this.lastWaveformUpdate = 0;
        this.updateThrottle = 50; // 50ms 节流
        
        // 调试信息
        this.debugMode = true;
        this.debugLogArray = [];
        
        console.log('🎨 UI管理器构造函数执行');
    }

    // 调试日志方法
    debugLog(message, data = null) {
        if (!this.debugMode) return;
        
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = {
            timestamp,
            message,
            data,
            stack: new Error().stack.split('\n').slice(2, 5).join('\n')
        };
        
        this.debugLogArray.push(logEntry);
        console.log(`🎨 [UI调试] ${timestamp} - ${message}`, data || '');
        
        // 限制日志数量
        if (this.debugLogArray.length > 100) {
            this.debugLogArray = this.debugLogArray.slice(-50);
        }
    }

    // 获取调试日志
    getDebugLog() {
        return this.debugLogArray;
    }

    // 初始化UI
    init() {
        this.debugLog('开始初始化UI管理器');
        
        this.cacheElements();
        this.initPanels();
        this.bindEvents();
        this.bindSettingsEvents();
        this.bindSliderEvents();
        this.bindAudioEffectEvents();
        this.setupMobileMenu();
        
        // 初始化GIF到第一帧
        setTimeout(() => {
            this.initGifToFirstFrame();
        }, 100);
        
        this.isInitialized = true;
        this.debugLog('UI管理器初始化完成');
    }

    // 缓存DOM元素
    cacheElements() {
        this.debugLog('开始缓存DOM元素');
        
        // 主要按钮
        this.elements.micBtn = document.getElementById('mic-btn');
        this.elements.settingsBtn = document.getElementById('settings-btn');
        this.elements.voiceSettingsBtn = document.getElementById('voice-settings-btn');
        this.elements.aiResourcesBtn = document.getElementById('ai-resources-btn');
        this.elements.closeSettingsBtn = document.getElementById('close-settings-btn');
        this.elements.closeVoiceSettingsBtn = document.getElementById('close-voice-settings-btn');
        this.elements.clearBtn = document.getElementById('clear-btn');
        this.elements.micTestBtn = document.getElementById('mic-test-btn');
        this.elements.speakerBtn = document.getElementById('speaker-btn');
        this.elements.diagnosticBtn = document.getElementById('diagnostic-btn');
        this.elements.testSoundBtn = document.getElementById('test-sound-btn');
        this.elements.resetSoundBtn = document.getElementById('reset-sound-btn');

        // 设置控件
        this.elements.languageSelect = document.getElementById('language');
        this.elements.microphoneSelect = document.getElementById('microphone');
        this.elements.sensitivitySlider = document.getElementById('sensitivity');
        this.elements.sensitivityValue = document.getElementById('sensitivity-value');
        this.elements.assistantVoiceSelect = document.getElementById('assistant-voice');
        this.elements.autoPunctuationCheckbox = document.getElementById('auto-punctuation');
        this.elements.autoReadCheckbox = document.getElementById('auto-read');
        this.elements.saveHistoryCheckbox = document.getElementById('save-history');

        // 声音设置控件
        this.elements.pitchSlider = document.getElementById('pitch');
        this.elements.pitchValue = document.getElementById('pitch-value');
        this.elements.rateSlider = document.getElementById('rate');
        this.elements.rateValue = document.getElementById('rate-value');
        this.elements.volumeSlider = document.getElementById('volume');
        this.elements.volumeValue = document.getElementById('volume-value');
        this.elements.timbreSlider = document.getElementById('timbre');
        this.elements.timbreValue = document.getElementById('timbre-value');
        this.elements.presetButtons = document.querySelectorAll('.preset-btn');

        // 音频效果开关
        this.elements.noiseReductionCheckbox = document.getElementById('noise-reduction');
        this.elements.echoCancellationCheckbox = document.getElementById('echo-cancellation');
        this.elements.voiceEnhancementCheckbox = document.getElementById('voice-enhancement');

        // 显示元素
        this.elements.interimResult = document.getElementById('interim-result');
        this.elements.finalResult = document.getElementById('final-result');
        this.elements.chatMessages = document.getElementById('chat-messages');
        this.elements.statusBar = document.getElementById('status-bar');
        this.elements.statusMessage = document.getElementById('status-message');
        this.elements.notification = document.getElementById('notification');
        this.elements.mobileMenuButton = document.getElementById('mobile-menu-button');
        this.elements.mobileMenu = document.getElementById('mobile-menu');
        this.elements.micTestIndicator = document.getElementById('mic-test-indicator');
        this.elements.micLevel = document.getElementById('mic-level');

        // 语音交互状态指示器
        this.elements.listeningIndicator = document.getElementById('listening-indicator');
        this.elements.processingIndicator = document.getElementById('processing-indicator');
        this.elements.audioLevelBar = document.getElementById('audio-level-bar');
        this.elements.audioLevelText = document.getElementById('audio-level-text');
        this.elements.waveformContainer = document.getElementById('waveform-container');
        this.elements.recognitionProgress = document.getElementById('recognition-progress');

        // 媒体面板元素
        this.elements.mediaPanel = document.getElementById('media-panel');
        this.elements.mediaContent = document.getElementById('media-content');
        this.elements.closeMediaPanel = document.getElementById('close-media-panel');
        this.elements.resourceBubbles = document.getElementById('resource-bubbles');
        this.elements.wordCloudContainer = document.getElementById('word-cloud-container');
        this.elements.imageScrollContainer = document.getElementById('image-scroll-container');

        // 侧边栏元素
        this.elements.sidebarToggle = document.getElementById('sidebar-toggle');
        this.elements.closeSidebar = document.getElementById('close-sidebar');
        this.elements.sidebar = document.getElementById('sidebar');
        this.elements.mainContent = document.getElementById('main-content');
        
        this.debugLog('DOM元素缓存完成', { 
            elementsCount: Object.keys(this.elements).length,
            missingElements: Object.entries(this.elements)
                .filter(([key, element]) => !element)
                .map(([key]) => key)
        });
    }

    // 初始化面板
    initPanels() {
        this.debugLog('开始初始化面板');
        this.panels.settings = document.getElementById('settings-panel');
        this.panels.voiceSettings = document.getElementById('voice-settings-panel');
        this.debugLog('面板初始化完成', { 
            settingsPanel: !!this.panels.settings, 
            voiceSettingsPanel: !!this.panels.voiceSettings 
        });
    }

    // 绑定事件
    bindEvents() {
        this.debugLog('开始绑定事件');
        
        // 主要按钮事件
        if (this.elements.micBtn) {
            this.elements.micBtn.addEventListener('click', () => {
                this.debugLog('麦克风按钮点击事件');
                this.emit('micToggle');
            });
        }

        // 设置按钮事件
        if (this.elements.settingsBtn) {
            this.elements.settingsBtn.addEventListener('click', () => {
                this.debugLog('设置按钮点击事件');
                this.toggleSettings();
            });
        }

        // 声音设置按钮事件
        if (this.elements.voiceSettingsBtn) {
            this.elements.voiceSettingsBtn.addEventListener('click', () => {
                this.debugLog('声音设置按钮点击事件');
                this.toggleVoiceSettings();
            });
        }

        // AI资源库按钮事件
        if (this.elements.aiResourcesBtn) {
            this.elements.aiResourcesBtn.addEventListener('click', () => {
                this.debugLog('AI资源库按钮点击事件');
                this.emit('showAIResources');
            });
        }

        // 清空对话按钮事件
        if (this.elements.clearBtn) {
            this.elements.clearBtn.addEventListener('click', () => {
                this.debugLog('清空对话按钮点击事件');
                this.clearConversation();
            });
        }

        // 麦克风测试按钮事件
        if (this.elements.micTestBtn) {
            this.elements.micTestBtn.addEventListener('click', () => {
                this.debugLog('麦克风测试按钮点击事件');
                this.emit('testMicrophone');
            });
        }

        // 扬声器按钮事件
        if (this.elements.speakerBtn) {
            this.elements.speakerBtn.addEventListener('click', () => {
                this.debugLog('扬声器按钮点击事件');
                this.emit('toggleSpeaker');
            });
        }

        // 诊断按钮事件
        if (this.elements.diagnosticBtn) {
            this.elements.diagnosticBtn.addEventListener('click', () => {
                this.debugLog('诊断按钮点击事件');
                this.emit('showDiagnostic');
            });
        }

        // 关闭设置面板按钮事件
        if (this.elements.closeSettingsBtn) {
            this.elements.closeSettingsBtn.addEventListener('click', () => {
                this.debugLog('关闭设置面板按钮点击事件');
                this.toggleSettings();
            });
        }

        // 关闭声音设置面板按钮事件
        if (this.elements.closeVoiceSettingsBtn) {
            this.elements.closeVoiceSettingsBtn.addEventListener('click', () => {
                this.debugLog('关闭声音设置面板按钮点击事件');
                this.toggleVoiceSettings();
            });
        }

        // 测试声音按钮事件
        if (this.elements.testSoundBtn) {
            this.elements.testSoundBtn.addEventListener('click', () => {
                this.debugLog('测试声音按钮点击事件');
                this.testSoundEffects();
            });
        }

        // 重置声音按钮事件
        if (this.elements.resetSoundBtn) {
            this.elements.resetSoundBtn.addEventListener('click', () => {
                this.debugLog('重置声音按钮点击事件');
                this.resetSoundSettings();
            });
        }

        // 侧边栏切换按钮事件
        if (this.elements.sidebarToggle) {
            this.elements.sidebarToggle.addEventListener('click', () => {
                this.debugLog('侧边栏切换按钮点击事件');
                this.toggleSidebar();
            });
        }

        // 关闭侧边栏按钮事件
        if (this.elements.closeSidebar) {
            this.elements.closeSidebar.addEventListener('click', () => {
                this.debugLog('关闭侧边栏按钮点击事件');
                this.toggleSidebar();
            });
        }

        // 监听媒体显示事件
        
        // 资源库面板关闭事件
        if (this.elements.closeMediaPanel) {
            this.elements.closeMediaPanel.addEventListener('click', () => {
                this.debugLog('关闭媒体面板按钮点击事件');
                this.hideMediaPanel();
            });
        }
        
        document.addEventListener('displayMedia', (event) => {
            this.debugLog('收到媒体显示事件', event.detail);
            console.log('UI管理器收到媒体显示事件:', event.detail);
            this.displayMedia(event.detail);
        });

        // 监听资源显示事件
        document.addEventListener('showResources', (event) => {
            this.debugLog('收到资源显示事件', event.detail);
            console.log('UI管理器收到资源显示事件:', event.detail);
            const { resources = [], query = '' } = event.detail;
            this.showMediaPanel();
            this.showResourceBubbles(resources);
        });

        // 监听用户对话框更新事件
        document.addEventListener('updateUserDialog', (event) => {
            this.debugLog('收到用户对话框更新事件', event.detail);
            console.log('UI管理器收到用户对话框更新事件:', event.detail);
            const { interimText, finalText } = event.detail;
            if (interimText || finalText) {
                const displayText = finalText || interimText;
                this.showUserDialogOverAvatar(displayText, 0);
            } else {
                // 不说话时不显示任何内容，移除对话框
                const existingDialog = document.querySelector('.user-dialog-overlay .dialog-bubble');
                if (existingDialog) {
                    existingDialog.remove();
                }
            }
        });

        // 监听语音识别开始事件
        document.addEventListener('startRecognition', () => {
            this.debugLog('收到语音识别开始事件');
            console.log('开始语音识别，保持静态图片');
            // 用户开始说话时，AI保持静态图片
        });

        // 监听语音识别结束事件
        document.addEventListener('endRecognition', () => {
            this.debugLog('收到语音识别结束事件');
            console.log('语音识别结束，恢复GIF动画');
            // 语音识别结束后，恢复AI的GIF动画
            this.startGifAnimation();
        });

        // 监听处理中事件
        document.addEventListener('processing', () => {
            this.debugLog('收到处理中事件');
            console.log('开始处理，显示处理动画');
            // 开始处理时，显示处理动画
            this.stopGifAnimation();
        });

        // 监听处理完成事件
        document.addEventListener('processingComplete', () => {
            this.debugLog('收到处理完成事件');
            console.log('处理完成，恢复GIF动画');
            // 处理完成后，恢复AI的GIF动画
            this.startGifAnimation();
        });

        this.debugLog('事件绑定完成');
    }

    // 绑定滑块事件
    bindSliderEvents() {
        if (this.elements.pitchSlider && this.elements.pitchValue) {
            this.elements.pitchSlider.addEventListener('input', () => {
                this.elements.pitchValue.textContent = this.elements.pitchSlider.value;
            });
        }

        if (this.elements.rateSlider && this.elements.rateValue) {
            this.elements.rateSlider.addEventListener('input', () => {
                this.elements.rateValue.textContent = this.elements.rateSlider.value;
            });
        }

        if (this.elements.volumeSlider && this.elements.volumeValue) {
            this.elements.volumeSlider.addEventListener('input', () => {
                this.elements.volumeValue.textContent = this.elements.volumeSlider.value;
            });
        }

        if (this.elements.timbreSlider && this.elements.timbreValue) {
            this.elements.timbreSlider.addEventListener('input', () => {
                this.elements.timbreValue.textContent = Utils.updateTimbreText(this.elements.timbreSlider.value);
            });
        }

        if (this.elements.sensitivitySlider && this.elements.sensitivityValue) {
            this.elements.sensitivitySlider.addEventListener('input', () => {
                this.elements.sensitivityValue.textContent = this.elements.sensitivitySlider.value;
            });
        }
    }

    // 绑定音频效果事件
    bindAudioEffectEvents() {
        if (this.elements.noiseReductionCheckbox) {
            this.elements.noiseReductionCheckbox.addEventListener('change', () => {
                this.emit('audioEffectChange', {
                    type: 'noiseReduction',
                    enabled: this.elements.noiseReductionCheckbox.checked
                });
                Utils.showNotification(`${this.elements.noiseReductionCheckbox.checked ? '启用' : '禁用'} 降噪处理`, 'info');
            });
        }

        if (this.elements.echoCancellationCheckbox) {
            this.elements.echoCancellationCheckbox.addEventListener('change', () => {
                this.emit('audioEffectChange', {
                    type: 'echoCancellation',
                    enabled: this.elements.echoCancellationCheckbox.checked
                });
                Utils.showNotification(`${this.elements.echoCancellationCheckbox.checked ? '启用' : '禁用'} 回声消除`, 'info');
            });
        }

        if (this.elements.voiceEnhancementCheckbox) {
            this.elements.voiceEnhancementCheckbox.addEventListener('change', () => {
                this.emit('audioEffectChange', {
                    type: 'voiceEnhancement',
                    enabled: this.elements.voiceEnhancementCheckbox.checked
                });
                Utils.showNotification(`${this.elements.voiceEnhancementCheckbox.checked ? '启用' : '禁用'} 语音增强`, 'info');
            });
        }
    }

    // 绑定设置事件
    bindSettingsEvents() {
        if (this.elements.microphoneSelect) {
            this.elements.microphoneSelect.addEventListener('change', () => {
                this.emit('deviceChange', this.elements.microphoneSelect.value);
            });
        }

        if (this.elements.languageSelect) {
            this.elements.languageSelect.addEventListener('change', () => {
                this.emit('languageChange', this.elements.languageSelect.value);
            });
        }

        if (this.elements.assistantVoiceSelect) {
            this.elements.assistantVoiceSelect.addEventListener('change', () => {
                this.emit('voiceTypeChange', this.elements.assistantVoiceSelect.value);
            });
        }

        if (this.elements.autoPunctuationCheckbox) {
            this.elements.autoPunctuationCheckbox.addEventListener('change', () => {
                this.emit('settingChange', {
                    type: 'autoPunctuation',
                    value: this.elements.autoPunctuationCheckbox.checked
                });
            });
        }

        if (this.elements.autoReadCheckbox) {
            this.elements.autoReadCheckbox.addEventListener('change', () => {
                this.emit('settingChange', {
                    type: 'autoRead',
                    value: this.elements.autoReadCheckbox.checked
                });
            });
        }

        if (this.elements.saveHistoryCheckbox) {
            this.elements.saveHistoryCheckbox.addEventListener('change', () => {
                this.emit('settingChange', {
                    type: 'saveHistory',
                    value: this.elements.saveHistoryCheckbox.checked
                });
            });
        }
    }

    // 设置移动端菜单
    setupMobileMenu() {
        if (this.elements.mobileMenuButton && this.elements.mobileMenu) {
            // 点击外部关闭菜单
            document.addEventListener('click', (event) => {
                if (!this.elements.mobileMenuButton.contains(event.target) && 
                    !this.elements.mobileMenu.contains(event.target)) {
                    this.elements.mobileMenu.classList.add('hidden');
                }
            });
        }
    }

    // 切换移动端菜单
    toggleMobileMenu() {
        if (this.elements.mobileMenu) {
            this.elements.mobileMenu.classList.toggle('hidden');
        }
    }

    // 切换设置面板
    toggleSettings() {
        if (this.panels.settings) {
            this.panels.settings.classList.toggle('hidden');
            if (!this.panels.settings.classList.contains('hidden')) {
                this.panels.voiceSettings.classList.add('hidden');
            }
        }
    }

    // 切换声音设置面板
    toggleVoiceSettings() {
        if (this.panels.voiceSettings) {
            this.panels.voiceSettings.classList.toggle('hidden');
            if (!this.panels.voiceSettings.classList.contains('hidden')) {
                this.panels.settings.classList.add('hidden');
            }
        }
    }

    // 切换侧边栏
    toggleSidebar() {
        if (this.elements.sidebar && this.elements.mainContent) {
            this.elements.sidebar.classList.toggle('active');
            this.elements.mainContent.classList.toggle('sidebar-active');
            
            // 更新按钮图标
            if (this.elements.sidebarToggle) {
                const icon = this.elements.sidebarToggle.querySelector('i');
                if (icon) {
                    if (this.elements.sidebar.classList.contains('active')) {
                        icon.className = 'fa fa-times text-lg';
                    } else {
                        icon.className = 'fa fa-bars text-lg';
                    }
                }
            }
        }
    }

    // 切换侧边栏
    toggleSidebar() {
        if (this.elements.sidebar && this.elements.mainContent) {
            this.elements.sidebar.classList.toggle('active');
            this.elements.mainContent.classList.toggle('lg:ml-[400px]');
            this.debugLog('侧边栏状态切换', { 
                isActive: this.elements.sidebar.classList.contains('active') 
            });
        }
    }

    // 清空对话
    clearConversation() {
        if (this.elements.chatMessages) {
            // 保留欢迎消息
            const welcomeMessage = this.elements.chatMessages.firstElementChild;
            this.elements.chatMessages.innerHTML = '';
            if (welcomeMessage) {
                this.elements.chatMessages.appendChild(welcomeMessage);
            }
        }
        Utils.showNotification('对话已清空', 'info');
    }

    // 朗读最后一条消息
    readLastMessage() {
        if (this.elements.chatMessages) {
            const lastMessage = this.elements.chatMessages.lastElementChild;
            if (lastMessage && lastMessage.querySelector('p')) {
                this.emit('speakText', lastMessage.querySelector('p').textContent);
            } else {
                Utils.showNotification('没有可朗读的消息', 'info');
            }
        }
    }

    // 测试声音效果
    testSoundEffects() {
        const testText = this.elements.languageSelect && this.elements.languageSelect.value.startsWith('zh')
            ? '这是一段声音测试。你可以调整音调、语速和音色等参数，找到最适合你的声音效果。'
            : 'This is a sound test. You can adjust parameters such as pitch, speed, and timbre to find the best sound for you.';

        this.emit('speakText', testText);
    }

    // 重置声音设置
    resetSoundSettings() {
        this.emit('resetSoundSettings');
        Utils.showNotification('声音设置已重置为默认值', 'info');
    }

    // 更新麦克风按钮状态
    updateMicButtonState(isListening) {
        if (!this.elements.micBtn) return;

        if (isListening) {
            this.elements.micBtn.classList.remove('bg-primary', 'hover:bg-primary/90');
            this.elements.micBtn.classList.add('bg-danger', 'hover:bg-danger/90');
            this.elements.micBtn.innerHTML = '<i class="fa fa-stop text-2xl"></i>';
        } else {
            this.elements.micBtn.classList.remove('bg-danger', 'hover:bg-danger/90');
            this.elements.micBtn.classList.add('bg-primary', 'hover:bg-primary/90');
            this.elements.micBtn.innerHTML = '<i class="fa fa-microphone text-2xl"></i>';
        }
    }

    // 更新转录本显示
    updateTranscriptDisplay(interimText, finalText) {
        if (this.elements.interimResult) {
            this.elements.interimResult.textContent = interimText;
            // 添加实时识别样式
            if (interimText) {
                this.elements.interimResult.classList.add('text-blue-600', 'font-medium');
            } else {
                this.elements.interimResult.classList.remove('text-blue-600', 'font-medium');
            }
        }
        if (this.elements.finalResult) {
            this.elements.finalResult.textContent = finalText;
        }
    }

    // 显示聆听指示器
    showListeningIndicator(show) {
        if (this.elements.listeningIndicator) {
            if (show) {
                this.elements.listeningIndicator.classList.remove('hidden');
                this.elements.listeningIndicator.innerHTML = `
                    <div class="flex items-center space-x-2">
                        <div class="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                        <span class="text-sm text-gray-600">正在聆听...</span>
                    </div>
                `;
            } else {
                this.elements.listeningIndicator.classList.add('hidden');
            }
        }
    }

    // 显示处理指示器
    showProcessingIndicator(show) {
        if (this.elements.processingIndicator) {
            if (show) {
                this.elements.processingIndicator.classList.remove('hidden');
                this.elements.processingIndicator.innerHTML = `
                    <div class="flex items-center space-x-2">
                        <div class="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        <span class="text-sm text-gray-600">正在处理...</span>
                    </div>
                `;
            } else {
                this.elements.processingIndicator.classList.add('hidden');
            }
        }
    }

    // 更新音频级别显示（优化版本）
    updateAudioLevelDisplay(level) {
        // 节流控制，避免频繁更新
        if (this.lastAudioUpdate && Date.now() - this.lastAudioUpdate < 50) {
            return;
        }
        this.lastAudioUpdate = Date.now();
        
        if (this.elements.audioLevelBar) {
            // 使用 requestAnimationFrame 优化渲染
            requestAnimationFrame(() => {
                this.elements.audioLevelBar.style.width = `${level}%`;
                
                // 根据级别改变颜色
                if (level > 80) {
                    this.elements.audioLevelBar.className = 'h-2 bg-red-500 rounded-full transition-all duration-200';
                } else if (level > 60) {
                    this.elements.audioLevelBar.className = 'h-2 bg-yellow-500 rounded-full transition-all duration-200';
                } else if (level > 30) {
                    this.elements.audioLevelBar.className = 'h-2 bg-green-500 rounded-full transition-all duration-200';
                } else {
                    this.elements.audioLevelBar.className = 'h-2 bg-blue-500 rounded-full transition-all duration-200';
                }
            });
        }
        
        if (this.elements.audioLevelText) {
            this.elements.audioLevelText.textContent = `${level}%`;
        }
    }

    // 更新波形显示（优化版本）
    updateWaveformDisplay(dataArray) {
        if (!this.elements.waveformContainer) return;

        // 使用 DocumentFragment 优化DOM操作
        const fragment = document.createDocumentFragment();
        
        // 创建波形条
        const barCount = 20; // 显示20个波形条
        const step = Math.floor(dataArray.length / barCount);

        for (let i = 0; i < barCount; i++) {
            const bar = document.createElement('div');
            const index = i * step;
            const value = dataArray[index] || 0;
            const height = Math.max(2, (value / 255) * 100);
            
            bar.className = 'bg-blue-500 rounded-full transition-all duration-100';
            bar.style.width = '3px';
            bar.style.height = `${height}%`;
            bar.style.minHeight = '2px';
            
            fragment.appendChild(bar);
        }

        // 使用 requestAnimationFrame 优化渲染
        requestAnimationFrame(() => {
            this.elements.waveformContainer.innerHTML = '';
            this.elements.waveformContainer.appendChild(fragment);
        });
    }

    // 更新识别进度
    updateRecognitionProgress(length) {
        if (this.elements.recognitionProgress) {
            // 根据文本长度计算进度（最大100%）
            const progress = Math.min(100, (length / 50) * 100);
            this.elements.recognitionProgress.style.width = `${progress}%`;
            
            // 根据进度改变颜色
            if (progress > 80) {
                this.elements.recognitionProgress.className = 'h-1 bg-green-500 transition-all duration-300';
            } else if (progress > 50) {
                this.elements.recognitionProgress.className = 'h-1 bg-yellow-500 transition-all duration-300';
            } else {
                this.elements.recognitionProgress.className = 'h-1 bg-blue-500 transition-all duration-300';
            }
        }
    }

    // 重置所有语音交互状态
    resetVoiceInteractionState() {
        this.showListeningIndicator(false);
        this.showProcessingIndicator(false);
        this.updateAudioLevelDisplay(0);
        this.updateRecognitionProgress(0);
        
        if (this.elements.waveformContainer) {
            this.elements.waveformContainer.innerHTML = '';
        }
    }

    // 添加用户消息
    addUserMessage(text) {
        this.debugLog('开始添加用户消息', { text, textLength: text.length });
        
        if (!this.elements.chatMessages) {
            this.debugLog('聊天消息容器不存在');
            console.log('聊天消息容器不存在');
            return;
        }

        const messageElement = document.createElement('div');
        messageElement.className = 'flex flex-col items-end message-appear user-message';
        
        messageElement.innerHTML = `
            <div class="flex items-start space-x-3 w-full justify-end">
                <div class="flex flex-col flex-1 items-end">
                    <div class="flex items-center space-x-2 mb-2">
                        <div class="flex items-center space-x-1">
                            <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                                <i class="fa fa-user mr-1"></i>用户
                            </span>
                        </div>
                        <div class="character-name user">您</div>
                    </div>
                    <div class="dialog-bubble user-dialog rounded-2xl rounded-br-none px-4 py-3 relative max-w-2xl shadow-lg hover:shadow-xl transition-all duration-300">
                        <div class="dialog-tail bottom-right"></div>
                        <div class="message-content">
                            ${text}
                        </div>
                        <div class="message-meta mt-2 pt-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                            <span class="flex items-center">
                                <i class="fa fa-clock mr-1"></i>
                                ${new Date().toLocaleTimeString()}
                            </span>
                            <div class="flex items-center space-x-2">
                                <button class="text-blue-500 hover:text-blue-600 transition-colors" title="复制消息">
                                    <i class="fa fa-copy"></i>
                                </button>
                                <button class="text-blue-500 hover:text-blue-600 transition-colors" title="编辑消息">
                                    <i class="fa fa-edit"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="flex-shrink-0 h-16 w-16 character-avatar">
                    <img src="人物形象/-2-unscreen.gif" alt="用户形象" class="w-full h-full object-contain">
                </div>
            </div>
        `;

        this.elements.chatMessages.appendChild(messageElement);
        Utils.scrollToBottom();
        
        // 添加用户消息交互功能
        this.addUserMessageInteractions(messageElement);
        
        this.debugLog('用户消息添加完成', { textLength: text.length });
        console.log('用户历史记录已添加:', text);
    }

    // 添加助手消息
    addAssistantMessage(text, delay = 0) {
        this.debugLog('开始添加助手消息', { textLength: text.length, delay });
        
        // 立即启动GIF动画，表示AI开始说话
        this.startGifAnimation();
        
        // 在头像头顶上方显示对话框
        this.showDialogOverAvatar(text, delay);
        
        // 在聊天区域添加消息作为历史记录
        setTimeout(() => {
            if (!this.elements.chatMessages) {
                this.debugLog('聊天消息容器不存在');
                console.log('聊天消息容器不存在');
                return;
            }

            const messageElement = document.createElement('div');
            messageElement.className = 'flex flex-col items-start message-appear ai-message';
            
            // 解析文本内容，支持富文本格式
            const formattedText = this.formatMessageContent(text);
            
            messageElement.innerHTML = `
                <div class="flex items-start space-x-3 w-full">
                    <div class="flex-shrink-0 h-16 w-16 character-avatar">
                        <img src="人物形象/image (6).png" alt="客服形象" class="w-full h-full object-contain">
                    </div>
                    <div class="flex flex-col flex-1">
                        <div class="flex items-center space-x-2 mb-2">
                            <div class="character-name ai">非遗文化AI助手</div>
                            <div class="flex items-center space-x-1">
                                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-heritage to-primary text-white">
                                    <i class="fa fa-dragon mr-1"></i>AI助手
                                </span>
                                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-culture to-gold text-white">
                                    <i class="fa fa-lightbulb mr-1"></i>智能
                                </span>
                            </div>
                        </div>
                        <div class="dialog-bubble ai-dialog rounded-2xl rounded-bl-none px-4 py-3 relative max-w-2xl shadow-lg hover:shadow-xl transition-all duration-300">
                            <div class="dialog-tail bottom-left"></div>
                            <div class="message-content">
                                ${formattedText}
                            </div>
                            <div class="message-meta mt-2 pt-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                                <span class="flex items-center">
                                    <i class="fa fa-clock mr-1"></i>
                                    ${new Date().toLocaleTimeString()}
                                </span>
                                <div class="flex items-center space-x-2">
                                    <button class="text-primary hover:text-secondary transition-colors" title="复制消息">
                                        <i class="fa fa-copy"></i>
                                    </button>
                                    <button class="text-primary hover:text-secondary transition-colors" title="朗读消息">
                                        <i class="fa fa-volume-up"></i>
                                    </button>
                                    <button class="text-primary hover:text-secondary transition-colors" title="收藏消息">
                                        <i class="fa fa-heart"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            this.elements.chatMessages.appendChild(messageElement);
            Utils.scrollToBottom();
            
            // 添加消息交互功能
            this.addMessageInteractions(messageElement);
            
            this.debugLog('助手消息添加完成', { textLength: text.length });
            console.log('历史记录已添加:', text);
        }, delay + 1000);
    }

    // 格式化消息内容，支持富文本
    formatMessageContent(text) {
        this.debugLog('开始格式化消息内容', { textLength: text.length });
        
        if (!text) return '';
        
        // 处理换行
        let formattedText = text.replace(/\n/g, '<br>');
        
        // 处理粗体文本 **文本**
        formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-heritage">$1</strong>');
        
        // 处理斜体文本 *文本*
        formattedText = formattedText.replace(/\*(.*?)\*/g, '<em class="italic text-primary">$1</em>');
        
        // 处理代码块 ```代码```
        formattedText = formattedText.replace(/```(.*?)```/gs, '<code class="block bg-gray-100 p-2 rounded text-sm font-mono text-gray-800 my-2">$1</code>');
        
        // 处理行内代码 `代码`
        formattedText = formattedText.replace(/`(.*?)`/g, '<code class="bg-gray-100 px-1 rounded text-sm font-mono text-gray-800">$1</code>');
        
        // 处理链接 [文本](链接)
        formattedText = formattedText.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" class="text-primary hover:text-secondary underline">$1</a>');
        
        // 处理列表项 - 项目
        formattedText = formattedText.replace(/^- (.+)$/gm, '<li class="ml-4">$1</li>');
        if (formattedText.includes('<li')) {
            formattedText = formattedText.replace(/(<li.*?<\/li>)/gs, '<ul class="list-disc space-y-1 my-2">$1</ul>');
        }
        
        // 处理数字列表 1. 项目
        formattedText = formattedText.replace(/^\d+\. (.+)$/gm, '<li class="ml-4">$1</li>');
        if (formattedText.includes('<li')) {
            formattedText = formattedText.replace(/(<li.*?<\/li>)/gs, '<ol class="list-decimal space-y-1 my-2">$1</ol>');
        }
        
        // 处理引用 > 文本
        formattedText = formattedText.replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-primary pl-4 my-2 italic text-gray-600">$1</blockquote>');
        
        // 处理分隔线 ---
        formattedText = formattedText.replace(/^---$/gm, '<hr class="my-4 border-gray-300">');
        
        // 处理表情符号
        const emojiMap = {
            '😊': '<span class="text-2xl">😊</span>',
            '🌟': '<span class="text-2xl">🌟</span>',
            '🎉': '<span class="text-2xl">🎉</span>',
            '💫': '<span class="text-2xl">💫</span>',
            '🎯': '<span class="text-2xl">🎯</span>',
            '✨': '<span class="text-2xl">✨</span>',
            '🍜': '<span class="text-2xl">🍜</span>',
            '🎨': '<span class="text-2xl">🎨</span>',
            '🎭': '<span class="text-2xl">🎭</span>'
        };
        
        for (const [emoji, html] of Object.entries(emojiMap)) {
            formattedText = formattedText.replace(new RegExp(emoji, 'g'), html);
        }
        
        this.debugLog('消息内容格式化完成', { originalLength: text.length, formattedLength: formattedText.length });
        return formattedText;
    }

    // 添加消息交互功能
    addMessageInteractions(messageElement) {
        const copyBtn = messageElement.querySelector('.fa-copy').parentElement;
        const readBtn = messageElement.querySelector('.fa-volume-up').parentElement;
        const favoriteBtn = messageElement.querySelector('.fa-heart').parentElement;
        
        // 复制功能
        copyBtn.addEventListener('click', () => {
            const content = messageElement.querySelector('.message-content').textContent;
            navigator.clipboard.writeText(content).then(() => {
                this.showNotification('消息已复制到剪贴板', 'success');
                copyBtn.innerHTML = '<i class="fa fa-check text-green-500"></i>';
                setTimeout(() => {
                    copyBtn.innerHTML = '<i class="fa fa-copy"></i>';
                }, 2000);
            });
        });
        
        // 朗读功能 - 使用自然语音合成
        readBtn.addEventListener('click', async () => {
            const content = messageElement.querySelector('.message-content').textContent;
            if ('speechSynthesis' in window) {
                // 优先使用自然语音合成系统
                if (window.naturalSpeechSynthesis) {
                    console.log('🎤 使用自然语音合成朗读消息');
                    await window.naturalSpeechSynthesis.speak(content, {
                        lang: 'zh-CN',
                        rate: 0.85
                    });
                } else if (window.globalSpeechManager) {
                    // 备用方案：使用全局语音合成管理器
                    window.globalSpeechManager.speak(content, {
                        lang: 'zh-CN',
                        rate: 0.9
                    });
                } else {
                    // 最后备用方案
                    const utterance = new SpeechSynthesisUtterance(content);
                    utterance.lang = 'zh-CN';
                    utterance.rate = 0.9;
                    speechSynthesis.speak(utterance);
                }
                
                readBtn.innerHTML = '<i class="fa fa-pause text-blue-500"></i>';
                setTimeout(() => {
                    readBtn.innerHTML = '<i class="fa fa-volume-up"></i>';
                }, 3000);
            }
        });
        
        // 收藏功能
        favoriteBtn.addEventListener('click', () => {
            favoriteBtn.classList.toggle('text-red-500');
            const isFavorited = favoriteBtn.classList.contains('text-red-500');
            
            if (isFavorited) {
                this.showNotification('消息已收藏', 'success');
                favoriteBtn.innerHTML = '<i class="fa fa-heart text-red-500"></i>';
            } else {
                this.showNotification('已取消收藏', 'info');
                favoriteBtn.innerHTML = '<i class="fa fa-heart"></i>';
            }
        });
    }

    // 显示通知
    showNotification(message, type = 'info') {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 z-[9999] px-4 py-3 rounded-lg shadow-lg transform translate-x-full transition-all duration-300`;
        
        // 根据类型设置样式
        const typeStyles = {
            'success': 'bg-green-500 text-white',
            'error': 'bg-red-500 text-white',
            'warning': 'bg-yellow-500 text-white',
            'info': 'bg-blue-500 text-white'
        };
        
        notification.className += ` ${typeStyles[type] || typeStyles.info}`;
        
        notification.innerHTML = `
            <div class="flex items-center space-x-2">
                <i class="fa ${type === 'success' ? 'fa-check' : type === 'error' ? 'fa-exclamation-triangle' : type === 'warning' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // 显示通知
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);
        
        // 自动隐藏
        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 3000);
    }

    // 添加用户消息交互功能
    addUserMessageInteractions(messageElement) {
        const copyBtn = messageElement.querySelector('.fa-copy').parentElement;
        const editBtn = messageElement.querySelector('.fa-edit').parentElement;
        
        // 复制功能
        copyBtn.addEventListener('click', () => {
            const content = messageElement.querySelector('.message-content').textContent;
            navigator.clipboard.writeText(content).then(() => {
                this.showNotification('消息已复制到剪贴板', 'success');
                copyBtn.innerHTML = '<i class="fa fa-check text-green-500"></i>';
                setTimeout(() => {
                    copyBtn.innerHTML = '<i class="fa fa-copy"></i>';
                }, 2000);
            });
        });
        
        // 编辑功能
        editBtn.addEventListener('click', () => {
            const contentDiv = messageElement.querySelector('.message-content');
            const originalText = contentDiv.textContent;
            
            // 创建编辑输入框
            const input = document.createElement('textarea');
            input.value = originalText;
            input.className = 'w-full p-2 border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500';
            input.style.minHeight = '60px';
            
            // 替换内容为输入框
            contentDiv.innerHTML = '';
            contentDiv.appendChild(input);
            input.focus();
            
            // 添加保存和取消按钮
            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'flex space-x-2 mt-2';
            buttonContainer.innerHTML = `
                <button class="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors">保存</button>
                <button class="px-3 py-1 bg-gray-500 text-white rounded text-sm hover:bg-gray-600 transition-colors">取消</button>
            `;
            contentDiv.appendChild(buttonContainer);
            
            // 保存按钮事件
            buttonContainer.querySelector('button:first-child').addEventListener('click', () => {
                const newText = input.value.trim();
                if (newText) {
                    contentDiv.innerHTML = this.formatMessageContent(newText);
                    this.showNotification('消息已更新', 'success');
                } else {
                    contentDiv.innerHTML = this.formatMessageContent(originalText);
                }
            });
            
            // 取消按钮事件
            buttonContainer.querySelector('button:last-child').addEventListener('click', () => {
                contentDiv.innerHTML = this.formatMessageContent(originalText);
            });
        });
    }

    // 在头像头顶上方显示对话框
    showDialogOverAvatar(text, delay = 0) {
        setTimeout(() => {
            // 移除现有的对话框
            const existingDialog = document.querySelector('.dialog-overlay .dialog-bubble');
            if (existingDialog) {
                existingDialog.remove();
            }

            // 创建新的对话框
            const dialogOverlay = document.querySelector('.dialog-overlay');
            if (dialogOverlay) {
                const dialogBubble = document.createElement('div');
                dialogBubble.className = 'dialog-bubble ai-dialog rounded-2xl rounded-bl-none px-4 py-3 relative mb-2 max-w-sm bg-white shadow-lg';
                dialogBubble.innerHTML = `
                    <div class="dialog-tail bottom-left"></div>
                    <p class="text-gray-800">${text}</p>
                `;
                
                dialogOverlay.appendChild(dialogBubble);

                // 添加动画效果
                dialogBubble.style.animation = 'dialogAppear 0.5s ease-out';
                
                // 注意：AI说完话后停止GIF动画现在由语音合成事件控制
                
                // 5秒后自动移除对话框
                setTimeout(() => {
                    if (dialogBubble.parentNode) {
                        dialogBubble.remove();
                    }
                }, 5000);
            }
        }, delay);
    }

    // 在用户头像头顶上方显示对话框
    showUserDialogOverAvatar(text, delay = 0) {
        setTimeout(() => {
            // 移除现有的用户对话框
            const existingDialog = document.querySelector('.user-dialog-overlay .dialog-bubble');
            if (existingDialog) {
                existingDialog.remove();
            }

            // 只有在有文本时才创建对话框
            if (text && text.trim() !== '') {
                const dialogOverlay = document.querySelector('.user-dialog-overlay');
                if (dialogOverlay) {
                    const dialogBubble = document.createElement('div');
                    dialogBubble.className = 'dialog-bubble user-dialog rounded-2xl rounded-br-none px-4 py-3 relative mb-2 max-w-sm bg-white shadow-lg';
                    dialogBubble.innerHTML = `
                        <div class="dialog-tail bottom-right"></div>
                        <p class="text-gray-800">${text}</p>
                    `;
                    
                    dialogOverlay.appendChild(dialogBubble);

                    // 添加动画效果
                    dialogBubble.style.animation = 'dialogAppear 0.5s ease-out';
                    
                    // 5秒后自动移除对话框
                    setTimeout(() => {
                        if (dialogBubble.parentNode) {
                            dialogBubble.remove();
                        }
                    }, 5000);
                }
            }
        }, delay);
    }

    // 启动GIF动画（AI说话时）
    startGifAnimation() {
        // 找到所有AI头像图片
        const aiAvatars = document.querySelectorAll('.character-avatar img');
        aiAvatars.forEach(img => {
            // 切换到GIF动画
            img.src = '人物形象/-2-unscreen.gif';
        });
        
        // 也处理固定位置的AI头像
        const fixedAiAvatar = document.querySelector('.character-avatar-large img');
        if (fixedAiAvatar) {
            fixedAiAvatar.src = '人物形象/-2-unscreen.gif';
        }
        
        console.log('AI开始说话，启动GIF动画');
    }

    // 停止GIF动画并切换到静态图片（不说话时）
    stopGifAnimation() {
        // 找到所有AI头像图片
        const aiAvatars = document.querySelectorAll('.character-avatar img');
        aiAvatars.forEach(img => {
            // 切换到静态PNG图片
            img.src = '人物形象/image (6).png';
        });
        
        // 也处理固定位置的AI头像
        const fixedAiAvatar = document.querySelector('.character-avatar-large img');
        if (fixedAiAvatar) {
            fixedAiAvatar.src = '人物形象/image (6).png';
        }
        
        console.log('AI已停止动画，切换到静态图片');
    }

    // 初始化时使用静态图片
    initGifToFirstFrame() {
        // 找到所有AI头像图片
        const aiAvatars = document.querySelectorAll('.character-avatar img');
        aiAvatars.forEach(img => {
            // 使用静态PNG图片
            img.src = '人物形象/image (6).png';
        });
        
        // 也处理固定位置的AI头像
        const fixedAiAvatar = document.querySelector('.character-avatar-large img');
        if (fixedAiAvatar) {
            fixedAiAvatar.src = '人物形象/image (6).png';
        }
        
        console.log('AI初始化使用静态图片');
    }

    // 事件发射器
    emit(event, data) {
        const customEvent = new CustomEvent('uiEvent', {
            detail: { event, data }
        });
        document.dispatchEvent(customEvent);
    }

    // 获取设置值
    getSettings() {
        return {
            language: this.elements.languageSelect ? this.elements.languageSelect.value : CONFIG.DEFAULT_LANGUAGE,
            microphone: this.elements.microphoneSelect ? this.elements.microphoneSelect.value : '',
            sensitivity: this.elements.sensitivitySlider ? parseInt(this.elements.sensitivitySlider.value) : CONFIG.DEFAULT_SENSITIVITY,
            assistantVoice: this.elements.assistantVoiceSelect ? this.elements.assistantVoiceSelect.value : CONFIG.DEFAULT_VOICE_TYPE,
            autoPunctuation: this.elements.autoPunctuationCheckbox ? this.elements.autoPunctuationCheckbox.checked : CONFIG.DEFAULT_AUTO_FEATURES.punctuation,
            autoRead: this.elements.autoReadCheckbox ? this.elements.autoReadCheckbox.checked : CONFIG.DEFAULT_AUTO_FEATURES.read,
            saveHistory: this.elements.saveHistoryCheckbox ? this.elements.saveHistoryCheckbox.checked : CONFIG.DEFAULT_AUTO_FEATURES.saveHistory
        };
    }

    // 获取音频效果设置
    getAudioEffects() {
        return {
            noiseReduction: this.elements.noiseReductionCheckbox ? this.elements.noiseReductionCheckbox.checked : CONFIG.DEFAULT_AUDIO_EFFECTS.noiseReduction,
            echoCancellation: this.elements.echoCancellationCheckbox ? this.elements.echoCancellationCheckbox.checked : CONFIG.DEFAULT_AUDIO_EFFECTS.echoCancellation,
            voiceEnhancement: this.elements.voiceEnhancementCheckbox ? this.elements.voiceEnhancementCheckbox.checked : CONFIG.DEFAULT_AUDIO_EFFECTS.voiceEnhancement
        };
    }

    // 获取声音设置
    getVoiceSettings() {
        return {
            pitch: this.elements.pitchSlider ? parseFloat(this.elements.pitchSlider.value) : CONFIG.DEFAULT_PITCH,
            rate: this.elements.rateSlider ? parseFloat(this.elements.rateSlider.value) : CONFIG.DEFAULT_RATE,
            volume: this.elements.volumeSlider ? parseFloat(this.elements.volumeSlider.value) : CONFIG.DEFAULT_VOLUME,
            timbre: this.elements.timbreSlider ? parseInt(this.elements.timbreSlider.value) : CONFIG.DEFAULT_TIMBRE
        };
    }

    // 显示生成中效果
    showGeneratingEffect(mediaType = 'both') {
        if (this.elements.mediaContent) {
            let title = '正在生成非遗文化内容...';
            let description = 'AI正在为您创建相关的图片和视频';
            
            if (mediaType === 'image') {
                title = '正在生成精美图片...';
                description = 'AI正在为您创建精美的图片';
            } else if (mediaType === 'video') {
                title = '正在生成精彩视频...';
                description = 'AI正在为您创建精彩的视频';
            }
            
            this.elements.mediaContent.innerHTML = `
                <div class="flex flex-col items-center justify-center h-full space-y-6">
                    <div class="text-center">
                        <div class="w-16 h-16 border-4 border-heritage border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <h3 class="text-xl font-semibold text-heritage mb-2">${title}</h3>
                        <p class="text-gray-600">${description}</p>
                    </div>
                    
                    <div class="w-full max-w-xs">
                        <div class="bg-white rounded-lg p-4 shadow-md mb-4">
                            <div class="flex items-center space-x-3 mb-3">
                                <div class="w-3 h-3 bg-heritage rounded-full animate-pulse"></div>
                                <span class="text-sm text-gray-600">分析用户需求</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2">
                                <div class="bg-heritage h-2 rounded-full animate-pulse" style="width: 60%"></div>
                            </div>
                        </div>
                        
                        ${mediaType === 'image' ? `
                        <div class="bg-white rounded-lg p-4 shadow-md mb-4">
                            <div class="flex items-center space-x-3 mb-3">
                                <div class="w-3 h-3 bg-culture rounded-full animate-pulse"></div>
                                <span class="text-sm text-gray-600">生成精美图片</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2">
                                <div class="bg-culture h-2 rounded-full animate-pulse" style="width: 80%"></div>
                            </div>
                        </div>
                        ` : mediaType === 'video' ? `
                        <div class="bg-white rounded-lg p-4 shadow-md mb-4">
                            <div class="flex items-center space-x-3 mb-3">
                                <div class="w-3 h-3 bg-culture rounded-full animate-pulse"></div>
                                <span class="text-sm text-gray-600">生成精彩视频</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2">
                                <div class="bg-culture h-2 rounded-full animate-pulse" style="width: 80%"></div>
                            </div>
                        </div>
                        ` : `
                        <div class="bg-white rounded-lg p-4 shadow-md mb-4">
                            <div class="flex items-center space-x-3 mb-3">
                                <div class="w-3 h-3 bg-culture rounded-full animate-pulse"></div>
                                <span class="text-sm text-gray-600">生成相关图片</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2">
                                <div class="bg-culture h-2 rounded-full animate-pulse" style="width: 80%"></div>
                            </div>
                        </div>
                        
                        <div class="bg-white rounded-lg p-4 shadow-md">
                            <div class="flex items-center space-x-3 mb-3">
                                <div class="w-3 h-3 bg-tradition rounded-full animate-pulse"></div>
                                <span class="text-sm text-gray-600">生成相关视频</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2">
                                <div class="bg-tradition h-2 rounded-full animate-pulse" style="width: 40%"></div>
                            </div>
                        </div>
                        `}
                    </div>
                </div>
            `;
        }
    }

    // 创建媒体内容
    createMediaContent(mediaInfo) {
        if (this.elements.mediaContent) {
            let content = `
                <div class="p-6 space-y-6">
                    <!-- 标题区域 -->
                    <div class="text-center">
                        <div class="inline-flex items-center space-x-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white px-4 py-2 rounded-full mb-4 shadow-lg">
                            <i class="fa fa-magic"></i>
                            <span class="text-sm font-medium">AI生成内容</span>
                        </div>
                        <h4 class="text-xl font-bold text-indigo-700 mb-2">${mediaInfo.title}</h4>
                        <p class="text-gray-600 text-sm leading-relaxed">${mediaInfo.description}</p>
                    </div>
            `;
            
            // 根据媒体类型决定显示内容
            const isImageOnly = mediaInfo.image && !mediaInfo.video;
            const isVideoOnly = mediaInfo.video && !mediaInfo.image;
            const isBoth = mediaInfo.image && mediaInfo.video;
            
            // 只显示图片（当只有图片时）
            if (isImageOnly) {
                content += `
                    <!-- 图片展示区域 -->
                    <div class="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden border border-indigo-200">
                        <div class="bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-3 border-b border-indigo-200">
                            <h5 class="text-md font-semibold text-indigo-700 flex items-center">
                                <i class="fa fa-image mr-2"></i>图片内容
                            </h5>
                        </div>
                        <div class="p-4">
                            <div class="relative group">
                                <img src="${mediaInfo.image}" alt="${mediaInfo.title}" 
                                     class="w-full h-64 object-cover rounded-lg shadow-md group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-105"
                                     onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                                <div class="hidden absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-lg flex items-end p-4">
                                    <div class="text-white">
                                        <i class="fa fa-exclamation-triangle text-2xl mb-2"></i>
                                        <p>图片加载失败</p>
                                    </div>
                                </div>
                                <!-- 生成标签 -->
                                <div class="absolute top-2 right-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-2 py-1 rounded-full text-xs font-medium shadow-lg">
                                    <i class="fa fa-image mr-1"></i>图片
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }
            
            // 只显示视频（当只有视频时）
            if (isVideoOnly) {
                content += `
                    <!-- 视频展示区域 -->
                    <div class="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden border border-indigo-200">
                        <div class="bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-3 border-b border-indigo-200">
                            <h5 class="text-md font-semibold text-indigo-700 flex items-center">
                                <i class="fa fa-video-camera mr-2"></i>视频内容
                            </h5>
                        </div>
                        <div class="p-4">
                            <div class="relative group">
                                <video controls class="w-full h-64 object-cover rounded-lg shadow-md group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-105">
                                    <source src="${mediaInfo.video}" type="video/mp4">
                                    <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-lg flex items-center justify-center">
                                        <div class="text-white text-center">
                                            <i class="fa fa-exclamation-triangle text-2xl mb-2"></i>
                                            <p>您的浏览器不支持视频播放</p>
                                        </div>
                                    </div>
                                </video>
                                <!-- 生成标签 -->
                                <div class="absolute top-2 right-2 bg-gradient-to-r from-heritage to-culture text-white px-2 py-1 rounded-full text-xs font-medium">
                                    <i class="fa fa-video-camera mr-1"></i>视频
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }
            
            // 同时显示图片和视频（当两者都存在时）
            if (isBoth) {
                content += `
                    <!-- 图片展示区域 -->
                    <div class="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden border border-indigo-200">
                        <div class="bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-3 border-b border-indigo-200">
                            <h5 class="text-md font-semibold text-indigo-700 flex items-center">
                                <i class="fa fa-image mr-2"></i>图片内容
                            </h5>
                        </div>
                        <div class="p-4">
                            <div class="relative group">
                                <img src="${mediaInfo.image}" alt="${mediaInfo.title}" 
                                     class="w-full h-64 object-cover rounded-lg shadow-md group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-105"
                                     onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                                <div class="hidden absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-lg flex items-end p-4">
                                    <div class="text-white">
                                        <i class="fa fa-exclamation-triangle text-2xl mb-2"></i>
                                        <p>图片加载失败</p>
                                    </div>
                                </div>
                                <!-- 生成标签 -->
                                <div class="absolute top-2 right-2 bg-gradient-to-r from-heritage to-culture text-white px-2 py-1 rounded-full text-xs font-medium">
                                    <i class="fa fa-image mr-1"></i>图片
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- 视频展示区域 -->
                    <div class="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden border border-indigo-200">
                        <div class="bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-3 border-b border-indigo-200">
                            <h5 class="text-md font-semibold text-indigo-700 flex items-center">
                                <i class="fa fa-video-camera mr-2"></i>视频内容
                            </h5>
                        </div>
                        <div class="p-4">
                            <div class="relative group">
                                <video controls class="w-full h-64 object-cover rounded-lg shadow-md group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-105">
                                    <source src="${mediaInfo.video}" type="video/mp4">
                                    <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-lg flex items-center justify-center">
                                        <div class="text-white text-center">
                                            <i class="fa fa-exclamation-triangle text-2xl mb-2"></i>
                                            <p>您的浏览器不支持视频播放</p>
                                        </div>
                                    </div>
                                </video>
                                <!-- 生成标签 -->
                                <div class="absolute top-2 right-2 bg-gradient-to-r from-heritage to-culture text-white px-2 py-1 rounded-full text-xs font-medium">
                                    <i class="fa fa-video-camera mr-1"></i>视频
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }
            
            // 确定内容类型显示
            let contentType = '';
            if (isImageOnly) {
                contentType = '图片展示';
            } else if (isVideoOnly) {
                contentType = '视频展示';
            } else if (isBoth) {
                contentType = '图片和视频展示';
            } else {
                contentType = '多媒体展示';
            }
            
            // 操作按钮和生成信息
            content += `
                    <!-- 操作按钮 -->
                    <div class="flex space-x-3">
                        <button class="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg">
                            <i class="fa fa-share"></i>
                            <span>分享文化</span>
                        </button>
                        <button class="flex-1 bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700 py-3 rounded-lg hover:from-indigo-200 hover:to-purple-200 transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg">
                            <i class="fa fa-download"></i>
                            <span>保存</span>
                        </button>
                    </div>
                    
                    <!-- 生成信息 -->
                    <div class="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4 border border-indigo-200">
                        <div class="flex items-center space-x-3 mb-2">
                            <i class="fa fa-info-circle text-indigo-600"></i>
                            <span class="text-sm font-medium text-indigo-700">生成信息</span>
                        </div>
                        <div class="text-xs text-gray-600 space-y-1">
                            <div>生成时间: ${new Date().toLocaleString()}</div>
                            <div>生成模型: 非遗文化AI助手 v2.0</div>
                            <div>内容类型: ${contentType}</div>
                        </div>
                    </div>
                </div>
            `;
            
            this.elements.mediaContent.innerHTML = content;
        }
    }

    // 显示媒体资源
    displayMedia(mediaInfo) {
        console.log('开始显示媒体资源:', mediaInfo);
        
        // 显示媒体面板
        this.showMediaPanel();
        
        // 清空媒体内容
        if (this.elements.mediaContent) {
            this.elements.mediaContent.innerHTML = '';
        }
        
        // 确定媒体类型
        let mediaType = 'both';
        if (mediaInfo.type === 'image' || (mediaInfo.image && !mediaInfo.video)) {
            mediaType = 'image';
        } else if (mediaInfo.type === 'video' || (mediaInfo.video && !mediaInfo.image)) {
            mediaType = 'video';
        }
        
        // 添加生成中效果
        this.showGeneratingEffect(mediaType);
        
        // 模拟生成延迟
        setTimeout(() => {
            this.createMediaContent(mediaInfo);
        }, 2000);
    }

    // 显示媒体面板
    showMediaPanel() {
        if (this.elements.mediaPanel) {
            this.elements.mediaPanel.classList.remove('translate-x-full');
            this.elements.mediaPanel.classList.add('translate-x-0', 'fade-in');
            console.log('媒体面板已显示');
        }
    }

    // 显示资源气泡
    showResourceBubbles(resources = []) {
        if (!this.elements.resourceBubbles) {
            console.warn('找不到资源气泡容器，尝试使用备用容器');
            // 尝试使用备用容器
            const backupContainer = document.getElementById('resource-gallery-container');
            if (!backupContainer) {
                console.error('找不到任何资源容器');
                return;
            }
            
            // 在备用容器中显示资源气泡
            this.showResourceBubblesInContainer(backupContainer, resources);
            return;
        }

        const resourceContainer = this.elements.resourceBubbles.querySelector('.relative');
        if (!resourceContainer) {
            console.error('找不到资源容器');
            return;
        }
        
        this.showResourceBubblesInContainer(resourceContainer, resources);
    }
    
    // 在指定容器中显示资源气泡
    showResourceBubblesInContainer(container, resources = []) {

        console.log('显示资源气泡，资源数量:', resources.length, '资源:', resources);

        if (!resources || resources.length === 0) {
            resourceContainer.innerHTML = `
                <div class="text-center text-inkLight py-8">
                    <i class="fa fa-lightbulb text-4xl mb-4 text-primary opacity-50"></i>
                    <p class="text-lg font-medium">AI资源库</p>
                    <p class="text-sm mt-2 text-gray-500">当AI回答问题时，相关资源将在此以冒泡形式展示</p>
                </div>
            `;
            return;
        }

        // 生成资源气泡HTML
        const bubblesHTML = resources.map((resource, index) => {
            // 确保资源数据完整
            const title = resource.title || resource.name || '文化资源';
            const description = resource.description || resource.content || '传统文化相关内容';
            const tags = resource.tags || [];
            
            return `
                <div class="resource-bubble bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 rounded-lg p-3 mb-3 hover:from-primary/20 hover:to-secondary/20 transition-all duration-300 cursor-pointer" 
                     style="animation-delay: ${index * 0.1}s;">
                    <div class="flex items-center space-x-2">
                        <i class="fa fa-lightbulb text-primary text-lg"></i>
                        <div class="flex-1">
                            <h5 class="text-sm font-medium text-primary">${title}</h5>
                            <p class="text-xs text-gray-600 mt-1">${description}</p>
                            ${tags.length > 0 ? `
                                <div class="flex flex-wrap gap-1 mt-2">
                                    ${tags.map(tag => `<span class="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full">${tag}</span>`).join('')}
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        resourceContainer.innerHTML = `
            <div class="p-4 space-y-3">
                <div class="text-center mb-4">
                    <h4 class="text-sm font-semibold text-primary mb-2">为您生成了 ${resources.length} 个相关资源</h4>
                </div>
                ${bubblesHTML}
                <div class="pb-4"></div>
            </div>
        `;
    }

    // 隐藏媒体面板
    hideMediaPanel() {
        if (this.elements.mediaPanel) {
            this.elements.mediaPanel.classList.add('translate-x-full');
            this.elements.mediaPanel.classList.remove('translate-x-0', 'fade-in');
            console.log('媒体面板已隐藏');
            
            // 清空资源库内容
            if (this.elements.resourceBubbles) {
                const resourceContainer = this.elements.resourceBubbles.querySelector('.relative');
                if (resourceContainer) {
                    resourceContainer.innerHTML = `
                        <div class="text-center text-inkLight py-8">
                            <i class="fa fa-lightbulb text-4xl mb-4 text-primary opacity-50"></i>
                            <p class="text-lg font-medium">AI资源库</p>
                            <p class="text-sm mt-2 text-gray-500">当AI回答问题时，相关资源将在此以冒泡形式展示</p>
                        </div>
                    `;
                }
            }
        }
    }
} 