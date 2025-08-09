// 自然语音合成管理器
// 专门优化AI语音，使其听起来更真实自然，而不是机械朗读

export class NaturalSpeechSynthesis {
    constructor() {
        this.isSpeaking = false;
        this.currentUtterance = null;
        this.voiceCache = new Map();
        this.naturalSettings = {
            // 更自然的语音参数
            pitch: 1.0,           // 音调：1.0为自然音调
            rate: 0.85,           // 语速：稍慢一些，更自然
            volume: 0.9,          // 音量：适中
            lang: 'zh-CN',        // 语言
            // 自然语音特征
            naturalPauses: true,   // 自然停顿
            emotionVariation: true, // 情感变化
            breathingPatterns: true, // 呼吸模式
            prosodyEnhancement: true // 韵律增强
        };
        
        this.emotionSettings = {
            happy: { pitch: 1.05, rate: 0.9, volume: 0.95 },
            calm: { pitch: 0.95, rate: 0.8, volume: 0.85 },
            excited: { pitch: 1.1, rate: 0.95, volume: 1.0 },
            thoughtful: { pitch: 0.9, rate: 0.75, volume: 0.8 }
        };
        
        this.init();
    }

    // 初始化
    async init() {
        console.log('🎤 初始化自然语音合成系统...');
        
        // 等待语音列表加载
        await this.waitForVoices();
        
        // 预加载最佳语音
        await this.preloadBestVoice();
        
        console.log('✅ 自然语音合成系统初始化完成');
    }

    // 等待语音列表加载
    async waitForVoices() {
        return new Promise((resolve) => {
            const voices = window.speechSynthesis.getVoices();
            if (voices.length > 0) {
                console.log(`🎵 语音列表已加载: ${voices.length} 个语音`);
                resolve();
            } else {
                console.log('⏳ 等待语音列表加载...');
                window.speechSynthesis.onvoiceschanged = () => {
                    const loadedVoices = window.speechSynthesis.getVoices();
                    console.log(`✅ 语音列表加载完成: ${loadedVoices.length} 个语音`);
                    window.speechSynthesis.onvoiceschanged = null;
                    resolve();
                };
                
                // 超时保护
                setTimeout(() => {
                    console.warn('⚠️ 语音列表加载超时');
                    resolve();
                }, 5000);
            }
        });
    }

    // 预加载最佳语音
    async preloadBestVoice() {
        const voices = window.speechSynthesis.getVoices();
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
                this.bestVoice = naturalVoice;
                console.log(`✅ 选择自然语音: ${naturalVoice.name}`);
            } else {
                this.bestVoice = chineseVoices[0];
                console.log(`✅ 选择中文语音: ${chineseVoices[0].name}`);
            }
        } else {
            console.warn('⚠️ 未找到中文语音');
        }
    }

    // 智能文本预处理
    preprocessText(text) {
        if (!text) return '';
        
        let processedText = text;
        
        // 1. 添加自然停顿
        if (this.naturalSettings.naturalPauses) {
            processedText = this.addNaturalPauses(processedText);
        }
        
        // 2. 情感分析并调整语音参数
        if (this.naturalSettings.emotionVariation) {
            const emotion = this.analyzeEmotion(processedText);
            this.adjustForEmotion(emotion);
        }
        
        // 3. 韵律优化
        if (this.naturalSettings.prosodyEnhancement) {
            processedText = this.enhanceProsody(processedText);
        }
        
        return processedText;
    }

    // 添加自然停顿
    addNaturalPauses(text) {
        // 在句号、问号、感叹号后添加短暂停顿
        text = text.replace(/([。！？])/g, '$1<break time="300ms"/>');
        
        // 在逗号后添加短暂停顿
        text = text.replace(/([，、])/g, '$1<break time="200ms"/>');
        
        // 在长句子中间添加自然停顿
        text = text.replace(/([^。！？，、]{20,})/g, (match) => {
            const midPoint = Math.floor(match.length / 2);
            return match.slice(0, midPoint) + '<break time="150ms"/>' + match.slice(midPoint);
        });
        
        return text;
    }

    // 情感分析
    analyzeEmotion(text) {
        const happyKeywords = ['高兴', '开心', '快乐', '太好了', '棒', '赞', '😊', '😄'];
        const excitedKeywords = ['激动', '兴奋', '惊喜', '太棒了', '🎉', '🔥'];
        const calmKeywords = ['平静', '安静', '温和', '柔和', '😌'];
        const thoughtfulKeywords = ['思考', '考虑', '分析', '研究', '🤔'];
        
        const lowerText = text.toLowerCase();
        
        if (happyKeywords.some(keyword => lowerText.includes(keyword))) {
            return 'happy';
        } else if (excitedKeywords.some(keyword => lowerText.includes(keyword))) {
            return 'excited';
        } else if (calmKeywords.some(keyword => lowerText.includes(keyword))) {
            return 'calm';
        } else if (thoughtfulKeywords.some(keyword => lowerText.includes(keyword))) {
            return 'thoughtful';
        }
        
        return 'neutral';
    }

    // 根据情感调整语音参数
    adjustForEmotion(emotion) {
        const emotionSetting = this.emotionSettings[emotion];
        if (emotionSetting) {
            this.naturalSettings.pitch = emotionSetting.pitch;
            this.naturalSettings.rate = emotionSetting.rate;
            this.naturalSettings.volume = emotionSetting.volume;
            console.log(`🎭 应用情感设置: ${emotion}`);
        }
    }

    // 韵律增强
    enhanceProsody(text) {
        // 在重要词汇上添加重音标记
        const importantWords = ['非遗', '文化', '传统', '传承', '保护', '重要', '珍贵'];
        
        importantWords.forEach(word => {
            const regex = new RegExp(`(${word})`, 'g');
            text = text.replace(regex, '<prosody rate="0.9" pitch="+10%">$1</prosody>');
        });
        
        return text;
    }

    // 自然语音合成
    async speak(text, options = {}) {
        if (!text || !('speechSynthesis' in window)) {
            console.warn('语音合成条件不满足');
            return;
        }

        // 如果正在说话，先停止
        if (this.isSpeaking) {
            this.stop();
        }

        try {
            console.log('🎤 开始自然语音合成...');
            
            // 预处理文本
            const processedText = this.preprocessText(text);
            
            // 合并设置
            const finalSettings = { ...this.naturalSettings, ...options };
            
            // 创建语音合成对象
            const utterance = new SpeechSynthesisUtterance(processedText);
            
            // 应用自然语音设置
            utterance.pitch = finalSettings.pitch;
            utterance.rate = finalSettings.rate;
            utterance.volume = finalSettings.volume;
            utterance.lang = finalSettings.lang;
            
            // 设置最佳语音
            if (this.bestVoice) {
                utterance.voice = this.bestVoice;
            }
            
            // 设置事件监听
            this.setupUtteranceEvents(utterance);
            
            // 开始语音合成
            window.speechSynthesis.speak(utterance);
            this.currentUtterance = utterance;
            this.isSpeaking = true;
            
            console.log('✅ 自然语音合成已启动');
            
        } catch (error) {
            console.error('❌ 自然语音合成失败:', error);
            this.isSpeaking = false;
        }
    }

    // 设置语音合成事件
    setupUtteranceEvents(utterance) {
        utterance.onstart = () => {
            console.log('🎤 自然语音合成开始');
            this.isSpeaking = true;
            this.dispatchEvent('speechStart');
        };

        utterance.onend = () => {
            console.log('🎤 自然语音合成结束');
            this.isSpeaking = false;
            this.currentUtterance = null;
            this.dispatchEvent('speechEnd');
        };

        utterance.onerror = (event) => {
            console.error('❌ 自然语音合成错误:', event.error);
            this.isSpeaking = false;
            this.currentUtterance = null;
            this.dispatchEvent('speechError', event.error);
        };

        utterance.onpause = () => {
            console.log('⏸️ 自然语音合成暂停');
            this.dispatchEvent('speechPause');
        };

        utterance.onresume = () => {
            console.log('▶️ 自然语音合成恢复');
            this.dispatchEvent('speechResume');
        };
    }

    // 停止语音合成
    stop() {
        if (this.isSpeaking) {
            window.speechSynthesis.cancel();
            this.isSpeaking = false;
            this.currentUtterance = null;
            console.log('🛑 自然语音合成已停止');
            this.dispatchEvent('speechStop');
        }
    }

    // 暂停语音合成
    pause() {
        if (this.isSpeaking && window.speechSynthesis.speaking) {
            window.speechSynthesis.pause();
            console.log('⏸️ 自然语音合成已暂停');
        }
    }

    // 恢复语音合成
    resume() {
        if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
            console.log('▶️ 自然语音合成已恢复');
        }
    }

    // 检查是否正在说话
    isCurrentlySpeaking() {
        return this.isSpeaking || window.speechSynthesis.speaking;
    }

    // 获取当前语音设置
    getCurrentSettings() {
        return { ...this.naturalSettings };
    }

    // 更新语音设置
    updateSettings(newSettings) {
        Object.assign(this.naturalSettings, newSettings);
        console.log('⚙️ 自然语音设置已更新:', this.naturalSettings);
    }

    // 设置情感模式
    setEmotionMode(emotion) {
        const emotionSetting = this.emotionSettings[emotion];
        if (emotionSetting) {
            this.updateSettings(emotionSetting);
            console.log(`🎭 已设置情感模式: ${emotion}`);
        }
    }

    // 获取可用语音列表
    getAvailableVoices() {
        return window.speechSynthesis.getVoices();
    }

    // 获取最佳语音信息
    getBestVoiceInfo() {
        return this.bestVoice ? {
            name: this.bestVoice.name,
            lang: this.bestVoice.lang,
            default: this.bestVoice.default
        } : null;
    }

    // 分发事件
    dispatchEvent(eventName, data = null) {
        const event = new CustomEvent(`naturalSpeech:${eventName}`, { detail: data });
        document.dispatchEvent(event);
    }

    // 测试自然语音
    async testNaturalSpeech() {
        const testTexts = [
            '您好！我是您的非遗文化小助手，很高兴为您服务！',
            '传统工艺是中华文化的瑰宝，需要我们共同传承和保护。',
            '哇！这个传统美食真是太棒了，让人回味无穷！',
            '让我仔细思考一下这个问题...嗯，我觉得应该这样理解。'
        ];

        console.log('🧪 开始自然语音测试...');
        
        for (let i = 0; i < testTexts.length; i++) {
            const text = testTexts[i];
            console.log(`测试 ${i + 1}/${testTexts.length}: ${text}`);
            
            await this.speak(text);
            
            // 等待语音完成
            await new Promise(resolve => {
                const checkComplete = () => {
                    if (!this.isCurrentlySpeaking()) {
                        resolve();
                    } else {
                        setTimeout(checkComplete, 100);
                    }
                };
                checkComplete();
            });
            
            // 短暂停顿
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        console.log('✅ 自然语音测试完成');
    }
}

// 创建全局自然语音合成实例
if (typeof window !== 'undefined') {
    window.naturalSpeechSynthesis = new NaturalSpeechSynthesis();
}
