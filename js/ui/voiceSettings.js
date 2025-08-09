import { CONFIG, SOUND_PRESETS } from '../data/config.js';
import { Utils } from '../utils/index.js';

// 声音设置管理类
export class VoiceSettingsManager {
    constructor(audioManager) {
        this.audioManager = audioManager;
        this.currentPreset = 'natural';
        this.settings = {
            pitch: CONFIG.DEFAULT_PITCH,
            rate: CONFIG.DEFAULT_RATE,
            volume: CONFIG.DEFAULT_VOLUME,
            timbre: CONFIG.DEFAULT_TIMBRE
        };
        this.audioEffects = { ...CONFIG.DEFAULT_AUDIO_EFFECTS };
    }

    // 应用声音预设
    applySoundPreset(presetName) {
        const preset = SOUND_PRESETS[presetName];
        if (!preset) {
            console.warn(`未找到预设: ${presetName}`);
            return false;
        }

        this.currentPreset = presetName;
        this.settings = { ...preset };

        // 更新UI控件
        this.updateUIControls(preset);

        // 更新均衡器
        this.updateEqualizer(preset.equalizer);

        // 更新预设按钮状态
        this.updatePresetButtonState(presetName);

        Utils.showNotification(`已应用 "${preset.name}" 声音预设`, 'info');
        return true;
    }

    // 更新UI控件
    updateUIControls(preset) {
        const pitchSlider = document.getElementById('pitch');
        const pitchValue = document.getElementById('pitch-value');
        const rateSlider = document.getElementById('rate');
        const rateValue = document.getElementById('rate-value');
        const volumeSlider = document.getElementById('volume');
        const volumeValue = document.getElementById('volume-value');
        const timbreSlider = document.getElementById('timbre');
        const timbreValue = document.getElementById('timbre-value');

        if (pitchSlider && pitchValue) {
            pitchSlider.value = preset.pitch;
            pitchValue.textContent = preset.pitch.toFixed(1);
        }

        if (rateSlider && rateValue) {
            rateSlider.value = preset.rate;
            rateValue.textContent = preset.rate.toFixed(1);
        }

        if (volumeSlider && volumeValue) {
            volumeSlider.value = preset.volume;
            volumeValue.textContent = preset.volume.toFixed(1);
        }

        if (timbreSlider && timbreValue) {
            timbreSlider.value = preset.timbre;
            timbreValue.textContent = Utils.updateTimbreText(preset.timbre);
        }
    }

    // 更新均衡器
    updateEqualizer(equalizerValues) {
        equalizerValues.forEach((value, index) => {
            const equalizerBar = document.querySelectorAll('.equalizer-bar')[index];
            if (equalizerBar) {
                equalizerBar.style.height = `${value}%`;
                // 转换为增益值 (-24 到 +12 dB)
                const gain = (value - 50) * 0.36; // 50% 对应 0dB
                if (this.audioManager && this.audioManager.biquadFilterNodes && this.audioManager.biquadFilterNodes[index]) {
                    this.audioManager.biquadFilterNodes[index].gain.value = gain;
                }
            }
        });
    }

    // 更新预设按钮状态
    updatePresetButtonState(activePresetName) {
        const presetButtons = document.querySelectorAll('.preset-btn');
        presetButtons.forEach(btn => {
            btn.classList.remove('active');
        });
        const activeButton = document.querySelector(`[data-preset="${activePresetName}"]`);
        if (activeButton) {
            activeButton.classList.add('active');
        }
    }

    // 重置声音设置
    resetSoundSettings() {
        // 应用默认预设
        this.applySoundPreset('natural');

        // 重置效果开关
        const noiseReductionCheckbox = document.getElementById('noise-reduction');
        const echoCancellationCheckbox = document.getElementById('echo-cancellation');
        const voiceEnhancementCheckbox = document.getElementById('voice-enhancement');

        if (noiseReductionCheckbox) noiseReductionCheckbox.checked = true;
        if (echoCancellationCheckbox) echoCancellationCheckbox.checked = true;
        if (voiceEnhancementCheckbox) voiceEnhancementCheckbox.checked = true;

        // 更新效果状态
        this.audioEffects = { ...CONFIG.DEFAULT_AUDIO_EFFECTS };

        // 更新音频管理器
        if (this.audioManager) {
            this.audioManager.updateAudioEffects(this.audioEffects);
        }

        Utils.showNotification('声音设置已重置为默认值', 'info');
    }

    // 更新音频效果
    updateAudioEffect(type, enabled) {
        this.audioEffects[type] = enabled;
        
        // 更新音频管理器
        if (this.audioManager) {
            this.audioManager.updateAudioEffects(this.audioEffects);
        }
    }

    // 获取当前设置
    getCurrentSettings() {
        return {
            ...this.settings,
            audioEffects: { ...this.audioEffects },
            currentPreset: this.currentPreset
        };
    }

    // 设置声音参数
    setVoiceParameter(parameter, value) {
        if (this.settings.hasOwnProperty(parameter)) {
            this.settings[parameter] = value;
        }
    }

    // 获取声音参数
    getVoiceParameter(parameter) {
        return this.settings[parameter];
    }

    // 测试声音效果
    testSoundEffects() {
        const languageSelect = document.getElementById('language');
        const testText = languageSelect && languageSelect.value.startsWith('zh')
            ? '这是一段声音测试。你可以调整音调、语速和音色等参数，找到最适合你的声音效果。'
            : 'This is a sound test. You can adjust parameters such as pitch, speed, and timbre to find the best sound for you.';

        this.speakText(testText);
    }

    // 文本朗读 - 使用自然语音合成
    async speakText(text) {
        if (!text || !('speechSynthesis' in window)) return;

        // 优先使用自然语音合成系统
        if (window.naturalSpeechSynthesis) {
            console.log('🎤 使用自然语音合成系统朗读文本');
            await window.naturalSpeechSynthesis.speak(text, {
                pitch: this.settings.pitch,
                rate: this.settings.rate,
                volume: this.settings.volume,
                lang: document.getElementById('language')?.value || 'zh-CN'
            });
            return;
        }

        // 备用方案：使用全局语音合成管理器
        if (window.globalSpeechManager) {
            window.globalSpeechManager.speak(text, {
                pitch: this.settings.pitch,
                rate: this.settings.rate,
                volume: this.settings.volume,
                lang: document.getElementById('language')?.value || 'zh-CN'
            });
            return;
        }

        // 备用方案
        const utterance = new SpeechSynthesisUtterance(text);

        // 应用当前声音设置
        utterance.pitch = this.settings.pitch;
        utterance.rate = this.settings.rate;
        utterance.volume = this.settings.volume;

        // 设置语言
        const languageSelect = document.getElementById('language');
        if (languageSelect) {
            utterance.lang = languageSelect.value;
        }

        // 设置语音类型
        const assistantVoiceSelect = document.getElementById('assistant-voice');
        if (assistantVoiceSelect) {
            const voiceType = assistantVoiceSelect.value;
            const voices = window.speechSynthesis.getVoices();

            // 尝试找到匹配的语音
            if (voices.length > 0) {
                if (voiceType === 'female') {
                    // 优先选择女声
                    const femaleVoice = voices.find(voice =>
                        voice.name.toLowerCase().includes('female') ||
                        voice.name.toLowerCase().includes('woman') ||
                        voice.name.includes('女')
                    );
                    if (femaleVoice) utterance.voice = femaleVoice;
                } else if (voiceType === 'male') {
                    // 优先选择男声
                    const maleVoice = voices.find(voice =>
                        voice.name.toLowerCase().includes('male') ||
                        voice.name.toLowerCase().includes('man') ||
                        voice.name.includes('男')
                    );
                    if (maleVoice) utterance.voice = maleVoice;
                }
            }
        }

        // 设置事件监听
        utterance.onstart = () => {
            window.isSpeaking = true;
            Utils.showStatus('正在朗读回复...', 'info');
        };

        utterance.onend = () => {
            window.isSpeaking = false;
            Utils.showStatus('可以继续说话了', 'info');
        };

        utterance.onerror = (event) => {
            window.isSpeaking = false;
            console.error('语音合成错误:', event.error);
            Utils.showStatus('朗读失败', 'error');
        };

        // 开始朗读
        window.speechSynthesis.speak(utterance);
    }

    // 获取预设列表
    getPresetList() {
        return Object.keys(SOUND_PRESETS).map(key => ({
            key,
            name: SOUND_PRESETS[key].name
        }));
    }

    // 检查预设是否存在
    hasPreset(presetName) {
        return SOUND_PRESETS.hasOwnProperty(presetName);
    }

    // 获取当前预设
    getCurrentPreset() {
        return this.currentPreset;
    }

    // 获取预设详情
    getPresetDetails(presetName) {
        return SOUND_PRESETS[presetName] || null;
    }

    // 应用自定义设置
    applyCustomSettings(settings) {
        if (settings.pitch !== undefined) this.settings.pitch = settings.pitch;
        if (settings.rate !== undefined) this.settings.rate = settings.rate;
        if (settings.volume !== undefined) this.settings.volume = settings.volume;
        if (settings.timbre !== undefined) this.settings.timbre = settings.timbre;

        // 更新UI
        this.updateUIControls(this.settings);
    }

    // 保存设置到本地存储
    saveSettings() {
        try {
            const settingsToSave = {
                settings: this.settings,
                audioEffects: this.audioEffects,
                currentPreset: this.currentPreset
            };
            localStorage.setItem('voiceSettings', JSON.stringify(settingsToSave));
        } catch (error) {
            console.error('保存设置失败:', error);
        }
    }

    // 从本地存储加载设置
    loadSettings() {
        try {
            const savedSettings = localStorage.getItem('voiceSettings');
            if (savedSettings) {
                const parsed = JSON.parse(savedSettings);
                if (parsed.settings) this.settings = { ...parsed.settings };
                if (parsed.audioEffects) this.audioEffects = { ...parsed.audioEffects };
                if (parsed.currentPreset && this.hasPreset(parsed.currentPreset)) {
                    this.currentPreset = parsed.currentPreset;
                }

                // 更新UI
                this.updateUIControls(this.settings);
                this.updatePresetButtonState(this.currentPreset);
            }
        } catch (error) {
            console.error('加载设置失败:', error);
        }
    }

    // 导出设置
    exportSettings() {
        const settingsToExport = {
            settings: this.settings,
            audioEffects: this.audioEffects,
            currentPreset: this.currentPreset,
            exportDate: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(settingsToExport, null, 2)], {
            type: 'application/json'
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `voice-settings-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // 导入设置
    importSettings(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const imported = JSON.parse(e.target.result);
                    if (imported.settings) this.settings = { ...imported.settings };
                    if (imported.audioEffects) this.audioEffects = { ...imported.audioEffects };
                    if (imported.currentPreset && this.hasPreset(imported.currentPreset)) {
                        this.currentPreset = imported.currentPreset;
                    }

                    // 更新UI
                    this.updateUIControls(this.settings);
                    this.updatePresetButtonState(this.currentPreset);

                    resolve(true);
                } catch (error) {
                    reject(new Error('设置文件格式无效'));
                }
            };
            reader.onerror = () => reject(new Error('读取文件失败'));
            reader.readAsText(file);
        });
    }
} 