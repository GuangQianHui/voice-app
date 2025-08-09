import { CONFIG, SOUND_PRESETS } from '../data/config.js';
import { Utils } from '../utils/index.js';
import { AudioManager } from '../audio/audioManager.js';
import { SpeechRecognitionManager } from '../speech/speechRecognition.js';
import { NaturalSpeechSynthesis } from '../speech/naturalSpeechSynthesis.js';
import { UIManager } from '../ui/uiManager.js';
import { VoiceSettingsManager } from '../ui/voiceSettings.js';
import { HistoryUIManager } from '../ui/historyUI.js';
import { SmartTipsManager } from '../ui/smartTips.js';
import { KnowledgeUpdateNotification } from '../ui/knowledgeUpdateNotification.js';

// 主应用类
export class VoiceAssistantApp {
    constructor() {
        this.audioManager = null;
        this.speechRecognition = null;
        this.uiManager = null;
        this.voiceSettings = null;
        this.historyUI = null;
        this.smartTips = null;
        this.knowledgeUpdateNotification = null;
        this.isInitialized = false;
        
        // 添加错误处理
        this.setupErrorHandling();
    }

    // 设置错误处理
    setupErrorHandling() {
        // 处理未捕获的错误
        window.addEventListener('error', (event) => {
            console.error('未捕获的错误:', event.error);
            this.handleError(event.error);
        });

        // 处理未处理的 Promise 拒绝
        window.addEventListener('unhandledrejection', (event) => {
            console.error('未处理的 Promise 拒绝:', event.reason);
            this.handleError(event.reason);
        });

        // 处理消息端口错误
        window.addEventListener('messageerror', (event) => {
            console.error('消息错误:', event);
            this.handleError(new Error('消息传递错误'));
        });
    }

    // 统一错误处理
    handleError(error) {
        // 检查是否是消息端口错误
        if (error && error.message && error.message.includes('message port closed')) {
            console.warn('检测到消息端口错误，这通常是由浏览器扩展引起的');
            Utils.showStatus('检测到浏览器扩展冲突，建议禁用扩展或使用无痕模式', 'warning');
            return;
        }

        // 其他错误处理
        const errorMessage = error?.message || error?.toString() || '未知错误';
        console.error('应用错误:', errorMessage);
        Utils.showStatus('应用出现错误: ' + errorMessage, 'error');
    }

    // 初始化应用
    async init() {
        try {
            // 检查浏览器支持
            this.checkBrowserSupport();

            // 初始化各个管理器
            this.audioManager = new AudioManager();
            this.uiManager = new UIManager();
            
            // 将UI管理器传递给音频管理器
            this.audioManager.uiManager = this.uiManager;
            
            this.speechRecognition = new SpeechRecognitionManager(this.audioManager);
            // 将UI管理器传递给语音识别管理器
            this.speechRecognition.uiManager = this.uiManager;
            
            this.voiceSettings = new VoiceSettingsManager(this.audioManager);
            this.historyUI = new HistoryUIManager();
            this.smartTips = new SmartTipsManager();
            this.knowledgeUpdateNotification = new KnowledgeUpdateNotification();

            // 初始化UI
            this.uiManager.init();

            // 绑定事件
            this.bindEvents();

            // 初始化语音识别
            this.speechRecognition.initRecognition();

            // 检查权限和设备
            await this.speechRecognition.checkMicrophonePermission();
            await this.speechRecognition.detectAudioDevices();

            // 初始化音频效果
            await this.audioManager.initAudioEffects();

            // 初始化自然语音合成系统
            console.log('🎤 初始化自然语音合成系统...');
            this.naturalSpeechSynthesis = new NaturalSpeechSynthesis();
            await this.naturalSpeechSynthesis.init();
            
            // 将自然语音合成系统设置为全局实例
            window.naturalSpeechSynthesis = this.naturalSpeechSynthesis;
            console.log('✅ 自然语音合成系统已设置为全局实例');

            // 应用默认预设
            this.voiceSettings.applySoundPreset('natural');

            // 加载保存的设置
            this.voiceSettings.loadSettings();

            // 添加知识库更新通知样式
            this.knowledgeUpdateNotification.addStyles();

            this.isInitialized = true;
            Utils.showStatus('应用初始化完成，自然语音合成已启用', 'success');

        } catch (error) {
            console.error('应用初始化失败:', error);
            this.handleError(error);
        }
    }

    // 检查浏览器支持
    checkBrowserSupport() {
        const support = Utils.checkBrowserSupport();
        
        if (!support.speechRecognition) {
            throw new Error('您的浏览器不支持语音识别功能。请使用Chrome、Edge等现代浏览器。');
        }

        if (!support.mediaDevices) {
            throw new Error('您的浏览器不支持媒体设备访问。请升级浏览器。');
        }

        if (!support.audioContext) {
            Utils.showStatus('您的浏览器不支持高级音频处理，无法使用声音优化功能', 'warning');
        }
    }

    // 绑定事件
    bindEvents() {
        // 监听UI事件
        document.addEventListener('uiEvent', (event) => {
            try {
                const { event: eventType, data } = event.detail;
                this.handleUIEvent(eventType, data);
            } catch (error) {
                console.error('处理UI事件时出错:', error);
                this.handleError(error);
            }
        });

        // 监听知识库更新事件
        document.addEventListener('knowledgeBaseUpdated', (event) => {
            try {
                this.handleKnowledgeBaseUpdate(event.detail);
            } catch (error) {
                console.error('处理知识库更新事件时出错:', error);
                this.handleError(error);
            }
        });

        // 监听资源显示事件
        document.addEventListener('showResources', (event) => {
            try {
                this.handleShowResources(event.detail);
            } catch (error) {
                console.error('处理资源显示事件时出错:', error);
                this.handleError(error);
            }
        });

        // 监听设置变更事件
        document.addEventListener('settingChanged', (event) => {
            try {
                this.handleSettingChange(event.detail);
            } catch (error) {
                console.error('处理设置变更事件时出错:', error);
                this.handleError(error);
            }
        });

        // 监听全局错误
        window.addEventListener('error', (event) => {
            this.handleError(event.error);
        });
    }

    // 处理UI事件
    handleUIEvent(eventType, data) {
        try {
            switch (eventType) {
                case 'toggleRecognition':
                    this.speechRecognition.toggleRecognition();
                    break;
                case 'micToggle':
                    this.speechRecognition.toggleRecognition();
                    break;
                case 'clearHistory':
                    this.historyUI.clearHistory();
                    break;
                case 'showSettings':
                    this.voiceSettings.showSettings();
                    break;
                case 'showVoiceSettings':
                    this.voiceSettings.showVoiceSettings();
                    break;
                case 'showAIResources':
                    this.showAIResources();
                    break;
                case 'testMicrophone':
                    this.speechRecognition.testMicrophone();
                    break;
                case 'toggleSpeaker':
                    this.audioManager.toggleSpeaker();
                    break;
                case 'showDiagnostic':
                    this.showDiagnostic();
                    break;
                case 'updateSettings':
                    this.updateSettings(data);
                    break;
                case 'exportHistory':
                    this.historyUI.exportHistory();
                    break;
                case 'importHistory':
                    this.historyUI.importHistory();
                    break;
                case 'showSmartTips':
                    this.smartTips.showTips();
                    break;
                case 'hideSmartTips':
                    this.smartTips.hideTips();
                    break;
                default:
                    console.warn('未知的UI事件类型:', eventType);
            }
        } catch (error) {
            console.error('处理UI事件时出错:', error);
            this.handleError(error);
        }
    }

    // 处理知识库更新
    handleKnowledgeBaseUpdate(updateInfo) {
        try {
            console.log('知识库更新:', updateInfo);
            
            // 显示更新通知
            this.showKnowledgeBaseUpdateNotification(updateInfo);
            
            // 更新状态
            this.updateKnowledgeBaseStatus(updateInfo);
            
            // 更新统计信息
            this.updateKnowledgeBaseStats(updateInfo);
            
        } catch (error) {
            console.error('处理知识库更新时出错:', error);
            this.handleError(error);
        }
    }

    // 显示知识库更新通知
    showKnowledgeBaseUpdateNotification(updateInfo) {
        try {
            this.knowledgeUpdateNotification.showNotification(updateInfo);
        } catch (error) {
            console.error('显示知识库更新通知时出错:', error);
        }
    }

    // 更新知识库状态
    updateKnowledgeBaseStatus(updateInfo) {
        try {
            const statusBar = document.getElementById('status-bar');
            const statusMessage = document.getElementById('status-message');
            
            if (statusBar && statusMessage) {
                statusMessage.textContent = `知识库已更新: ${updateInfo.type} - ${updateInfo.count} 项`;
                statusBar.classList.remove('hidden');
                
                setTimeout(() => {
                    statusBar.classList.add('hidden');
                }, 3000);
            }
        } catch (error) {
            console.error('更新知识库状态时出错:', error);
        }
    }

    // 更新知识库统计信息
    updateKnowledgeBaseStats(updateInfo) {
        try {
            // 这里可以添加更新统计信息的逻辑
            console.log('知识库统计信息已更新');
        } catch (error) {
            console.error('更新知识库统计信息时出错:', error);
        }
    }

    // 处理资源显示
    handleShowResources(resourceInfo) {
        try {
            console.log('显示资源:', resourceInfo);
            // 这里可以添加显示资源的逻辑
        } catch (error) {
            console.error('处理资源显示时出错:', error);
            this.handleError(error);
        }
    }

    // 显示AI资源
    showAIResources() {
        try {
            console.log('显示AI资源库');
            
            // 示例资源数据
            const sampleResources = [
                {
                    title: '传统手工艺',
                    description: '包括陶瓷、刺绣、木雕等传统工艺技术',
                    type: 'craft',
                    tags: ['手工艺', '传统', '文化']
                },
                {
                    title: '非遗美食',
                    description: '各地传统美食制作技艺和文化传承',
                    type: 'food',
                    tags: ['美食', '传统', '文化']
                },
                {
                    title: '传统戏曲',
                    description: '京剧、昆曲、豫剧等传统戏曲艺术',
                    type: 'opera',
                    tags: ['戏曲', '艺术', '传统']
                },
                {
                    title: '民间艺术',
                    description: '剪纸、皮影、泥塑等民间艺术形式',
                    type: 'folk',
                    tags: ['民间艺术', '传统', '文化']
                },
                {
                    title: '传统建筑',
                    description: '古建筑、园林、民居等传统建筑艺术',
                    type: 'architecture',
                    tags: ['建筑', '传统', '文化']
                },
                {
                    title: '传统服饰',
                    description: '汉服、旗袍、民族服饰等传统服装文化',
                    type: 'costume',
                    tags: ['服饰', '传统', '文化']
                },
                {
                    title: '传统音乐',
                    description: '古琴、琵琶、二胡等传统乐器演奏',
                    type: 'music',
                    tags: ['音乐', '传统', '艺术']
                },
                {
                    title: '传统医药',
                    description: '中医、中药、针灸等传统医学文化',
                    type: 'medicine',
                    tags: ['医药', '传统', '文化']
                },
                {
                    title: '传统节日',
                    description: '春节、端午、中秋等传统节日文化',
                    type: 'festival',
                    tags: ['节日', '传统', '文化']
                },
                {
                    title: '传统礼仪',
                    description: '茶道、香道、礼仪等传统文化礼仪',
                    type: 'etiquette',
                    tags: ['礼仪', '传统', '文化']
                }
            ];
            
            // 触发显示资源事件
            document.dispatchEvent(new CustomEvent('showResources', {
                detail: {
                    type: 'ai',
                    query: '传统',
                    category: 'all',
                    resources: sampleResources
                }
            }));
        } catch (error) {
            console.error('显示AI资源时出错:', error);
            this.handleError(error);
        }
    }

    // 显示诊断信息
    showDiagnostic() {
        try {
            console.log('显示诊断信息');
            
            const status = this.getAppStatus();
            const diagnosticInfo = {
                speechRecognition: status.speechRecognition,
                dialogueManager: status.dialogueManager,
                uiManager: status.uiManager,
                timestamp: new Date().toISOString()
            };
            
            // 显示诊断信息
            alert(`诊断信息:\n\n语音识别状态: ${JSON.stringify(diagnosticInfo.speechRecognition, null, 2)}\n\n对话管理器状态: ${JSON.stringify(diagnosticInfo.dialogueManager, null, 2)}\n\nUI管理器状态: ${JSON.stringify(diagnosticInfo.uiManager, null, 2)}`);
            
        } catch (error) {
            console.error('显示诊断信息时出错:', error);
            this.handleError(error);
        }
    }

    // 处理设置变更
    handleSettingChange(setting) {
        try {
            console.log('设置变更:', setting);
            
            // 更新语音识别设置
            if (setting.type === 'recognition') {
                this.speechRecognition.updateSettings(setting.data);
            }
            
            // 更新音频设置
            if (setting.type === 'audio') {
                this.audioManager.applySettings(setting.data);
            }
            
            // 更新UI设置
            if (setting.type === 'ui') {
                this.uiManager.applySettings(setting.data);
            }
            
        } catch (error) {
            console.error('处理设置变更时出错:', error);
            this.handleError(error);
        }
    }

    // 获取应用状态
    getAppStatus() {
        return {
            isInitialized: this.isInitialized,
            isListening: this.speechRecognition?.isListening || false,
            hasMicrophonePermission: this.speechRecognition?.hasPermission || false,
            audioDevices: this.speechRecognition?.availableDevices || [],
            currentSettings: this.speechRecognition?.currentSettings || {}
        };
    }

    // 获取设置
    getSettings() {
        return {
            recognition: this.speechRecognition?.currentSettings || {},
            audio: this.audioManager?.getSettings() || {},
            ui: this.uiManager?.getSettings() || {}
        };
    }

    // 应用设置
    applySettings(settings) {
        try {
            if (settings.recognition) {
                this.speechRecognition.updateSettings(settings.recognition);
            }
            
            if (settings.audio) {
                this.audioManager.applySettings(settings.audio);
            }
            
            if (settings.ui) {
                this.uiManager.applySettings(settings.ui);
            }
        } catch (error) {
            console.error('应用设置时出错:', error);
            this.handleError(error);
        }
    }

    // 保存设置
    saveSettings() {
        try {
            const settings = this.getSettings();
            localStorage.setItem('voice_assistant_settings', JSON.stringify(settings));
            Utils.showStatus('设置已保存', 'success');
        } catch (error) {
            console.error('保存设置时出错:', error);
            this.handleError(error);
        }
    }

    // 导出设置
    exportSettings() {
        try {
            const settings = this.getSettings();
            const dataStr = JSON.stringify(settings, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            
            const link = document.createElement('a');
            link.href = URL.createObjectURL(dataBlob);
            link.download = 'voice_assistant_settings.json';
            link.click();
            
            Utils.showStatus('设置已导出', 'success');
        } catch (error) {
            console.error('导出设置时出错:', error);
            this.handleError(error);
        }
    }

    // 导入设置
    async importSettings(file) {
        try {
            const text = await file.text();
            const settings = JSON.parse(text);
            this.applySettings(settings);
            Utils.showStatus('设置已导入', 'success');
        } catch (error) {
            console.error('导入设置时出错:', error);
            this.handleError(error);
        }
    }

    // 清理资源
    dispose() {
        try {
            if (this.speechRecognition) {
                this.speechRecognition.dispose();
            }
            
            if (this.audioManager) {
                this.audioManager.dispose();
            }
            
            if (this.uiManager) {
                this.uiManager.dispose();
            }
            
            console.log('应用资源已清理');
        } catch (error) {
            console.error('清理资源时出错:', error);
        }
    }
}

// 页面卸载时清理资源
window.addEventListener('beforeunload', () => {
    if (window.voiceAssistantApp) {
        window.voiceAssistantApp.dispose();
    }
}); 