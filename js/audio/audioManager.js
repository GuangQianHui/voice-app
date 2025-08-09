import { CONFIG, AUDIO_FREQUENCIES } from '../data/config.js';
import { Utils } from '../utils/index.js';

// 音频管理类
export class AudioManager {
    constructor() {
        this.audioContext = null;
        this.sourceNode = null;
        this.gainNode = null;
        this.biquadFilterNodes = [];
        this.compressorNode = null;
        this.noiseFilterNode = null;
        this.convolverNode = null;
        this.analyser = null;
        this.microphone = null;
        this.mediaStream = null;
        this.audioLevel = 0;
        this.audioEffects = { ...CONFIG.DEFAULT_AUDIO_EFFECTS };
        this.equalizerBars = [];
        this.isInitialized = false;
        
        // 性能优化相关
        this.audioLevelInterval = null;
        this.lastAudioUpdate = 0;
        this.audioUpdateThrottle = 50; // 50ms 节流
        this.maxAudioLevel = 100;
        this.audioLevelHistory = [];
        this.maxHistoryLength = 10;
        this.isMonitoring = false;
    }

    // 初始化音频效果
    async initAudioEffects() {
        try {
            if (this.audioContext) {
                await this.audioContext.close();
            }

            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

            // 创建音频节点
            this.gainNode = this.audioContext.createGain();
            this.compressorNode = this.audioContext.createDynamicsCompressor();
            this.noiseFilterNode = this.audioContext.createBiquadFilter();
            this.noiseFilterNode.type = 'highpass';
            this.noiseFilterNode.frequency.value = 100; // 过滤低频噪音

            // 创建多段均衡器
            this.biquadFilterNodes = [];
            AUDIO_FREQUENCIES.forEach((freq, index) => {
                const filter = this.audioContext.createBiquadFilter();
                filter.type = 'peaking';
                filter.frequency.value = freq;
                filter.Q.value = 1.4;
                filter.gain.value = 0; // 默认增益为0
                this.biquadFilterNodes.push(filter);
            });

            // 创建卷积器用于音效处理（混响等）
            this.convolverNode = this.audioContext.createConvolver();

            // 连接音频节点
            this.gainNode.connect(this.compressorNode);
            this.compressorNode.connect(this.noiseFilterNode);

            // 连接均衡器节点链
            let lastNode = this.noiseFilterNode;
            this.biquadFilterNodes.forEach(filter => {
                lastNode.connect(filter);
                lastNode = filter;
            });

            // 连接到输出
            lastNode.connect(this.convolverNode);
            this.convolverNode.connect(this.audioContext.destination);

            this.isInitialized = true;
            return true;
        } catch (error) {
            console.error('初始化音频效果失败:', error);
            Utils.showStatus('音频效果初始化失败，可能不支持高级声音处理', 'warning');
            return false;
        }
    }

    // 开始音频监测
    async startAudioMonitoring(deviceId = null) {
        if (!this.isInitialized) {
            await this.initAudioEffects();
        }

        try {
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 256;

            // 选择指定的麦克风设备
            const constraints = {
                audio: {
                    deviceId: deviceId ? { exact: deviceId } : undefined,
                    echoCancellation: this.audioEffects.echoCancellation,
                    noiseSuppression: this.audioEffects.noiseReduction
                },
                video: false
            };

            this.mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
            this.microphone = this.audioContext.createMediaStreamSource(this.mediaStream);

            // 如果启用了语音增强，连接到效果处理器
            if (this.audioEffects.voiceEnhancement) {
                this.microphone.connect(this.gainNode);
                this.gainNode.connect(this.analyser);
            } else {
                this.microphone.connect(this.analyser);
            }

            // 定期更新音频级别（优化版本）
            this.isMonitoring = true;
            this.audioLevelInterval = setInterval(() => {
                // 检查是否应该停止监测
                if (!this.isMonitoring || !this.analyser) {
                    console.warn('音频监测已停止或分析器未初始化');
                    this.stopAudioMonitoring();
                    return;
                }

                try {
                    const now = Date.now();
                    // 节流控制
                    if (now - this.lastAudioUpdate < this.audioUpdateThrottle) {
                        return;
                    }
                    this.lastAudioUpdate = now;

                    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
                    this.analyser.getByteFrequencyData(dataArray);

                    // 计算平均音量（优化算法）
                    let sum = 0;
                    let count = 0;
                    for (let i = 0; i < dataArray.length; i += 2) { // 只处理一半的数据点
                        sum += dataArray[i];
                        count++;
                    }
                    const newLevel = Math.round((sum / count) / 255 * 100);
                    
                    // 平滑处理，避免剧烈波动
                    this.audioLevel = Math.round(this.audioLevel * 0.7 + newLevel * 0.3);
                    
                    // 限制最大值
                    this.audioLevel = Math.min(this.audioLevel, this.maxAudioLevel);

                    // 更新历史记录
                    this.updateAudioLevelHistory(this.audioLevel);

                    // 更新音频级别显示
                    this.updateAudioLevelDisplay(this.audioLevel);

                    // 更新波形显示（降低频率）
                    if (now % 200 < this.audioUpdateThrottle) { // 每200ms更新一次波形
                        this.updateWaveformDisplay(dataArray);
                    }

                    // 音量反馈
                    this.provideAudioFeedback(this.audioLevel);
                } catch (error) {
                    console.error('音频级别更新失败:', error);
                    // 如果出错，停止监测
                    this.stopAudioMonitoring();
                }
            }, 50); // 更频繁的更新，但通过节流控制实际更新频率

            return true;
        } catch (err) {
            console.error('无法访问麦克风:', err);
            Utils.showStatus('无法访问麦克风: ' + err.message, 'error');
            return false;
        }
    }

    // 更新音频级别历史记录
    updateAudioLevelHistory(level) {
        this.audioLevelHistory.push(level);
        if (this.audioLevelHistory.length > this.maxHistoryLength) {
            this.audioLevelHistory.shift();
        }
    }

    // 获取平均音频级别
    getAverageAudioLevel() {
        if (this.audioLevelHistory.length === 0) return 0;
        const sum = this.audioLevelHistory.reduce((a, b) => a + b, 0);
        return Math.round(sum / this.audioLevelHistory.length);
    }

    // 更新音频级别显示
    updateAudioLevelDisplay(level) {
        // 通过UI管理器更新
        if (this.uiManager) {
            this.uiManager.updateAudioLevelDisplay(level);
        } else {
            // 备用方案：直接操作DOM
            const audioLevelBar = document.getElementById('audio-level-bar');
            const audioLevelText = document.getElementById('audio-level-text');
            
            if (audioLevelBar) {
                audioLevelBar.style.width = `${level}%`;
                
                // 根据级别改变颜色
                if (level > 80) {
                    audioLevelBar.className = 'h-2 bg-red-500 transition-all duration-200';
                } else if (level > 60) {
                    audioLevelBar.className = 'h-2 bg-yellow-500 transition-all duration-200';
                } else if (level > 30) {
                    audioLevelBar.className = 'h-2 bg-green-500 transition-all duration-200';
                } else {
                    audioLevelBar.className = 'h-2 bg-blue-500 transition-all duration-200';
                }
            }
            
            if (audioLevelText) {
                audioLevelText.textContent = `${level}%`;
            }
        }
    }

    // 更新波形显示
    updateWaveformDisplay(dataArray) {
        // 通过UI管理器更新
        if (this.uiManager) {
            this.uiManager.updateWaveformDisplay(dataArray);
        } else {
            // 备用方案：直接操作DOM
            const waveformContainer = document.getElementById('waveform-container');
            if (!waveformContainer) return;

            // 清空现有波形
            waveformContainer.innerHTML = '';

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
                
                waveformContainer.appendChild(bar);
            }
        }
    }

    // 提供音频反馈
    provideAudioFeedback(level) {
        // 只在有显著变化时提供反馈
        if (this.lastAudioLevel === undefined) {
            this.lastAudioLevel = level;
            return;
        }

        const levelDiff = Math.abs(level - this.lastAudioLevel);
        if (levelDiff < 10) return; // 变化太小不提示

        if (level > 80) {
            Utils.showStatus('🔊 音量过大，可能影响识别质量', 'warning');
        } else if (level < 10) {
            Utils.showStatus('🔇 音量过小，请靠近麦克风说话', 'warning');
        } else if (level > 60 && level <= 80) {
            Utils.showStatus('🎤 音量适中，识别效果良好', 'success');
        }

        this.lastAudioLevel = level;
    }

    // 停止音频监测
    stopAudioMonitoring() {
        // 设置停止标志
        this.isMonitoring = false;
        
        if (this.audioLevelInterval) {
            clearInterval(this.audioLevelInterval);
            this.audioLevelInterval = null;
        }

        if (this.microphone) {
            this.microphone.disconnect();
            this.microphone = null;
        }

        // 停止媒体流
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
            this.mediaStream = null;
        }

        if (this.analyser) {
            this.analyser.disconnect();
            this.analyser = null;
        }

        // 重置音频级别和历史记录
        this.audioLevel = 0;
        this.audioLevelHistory = [];
        this.lastAudioUpdate = 0;
        this.lastAudioLevel = undefined;

        // 重置音频级别显示
        this.updateAudioLevelDisplay(0);
        
        // 清空波形显示
        const waveformContainer = document.getElementById('waveform-container');
        if (waveformContainer) {
            waveformContainer.innerHTML = '';
        }
    }

    // 开始麦克风测试
    async startMicTest(deviceId = null) {
        if (this.micTestInterval) {
            this.stopMicTest();
            return;
        }

        if (!this.isInitialized) {
            await this.initAudioEffects();
        }

        try {
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 256;

            // 选择指定的麦克风设备
            const constraints = {
                audio: {
                    deviceId: deviceId ? { exact: deviceId } : undefined,
                    echoCancellation: this.audioEffects.echoCancellation,
                    noiseSuppression: this.audioEffects.noiseReduction
                },
                video: false
            };

            this.mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
            this.microphone = this.audioContext.createMediaStreamSource(this.mediaStream);

            // 连接到音频效果处理器
            if (this.audioEffects.voiceEnhancement) {
                this.microphone.connect(this.gainNode);
                this.gainNode.connect(this.analyser);
            } else {
                this.microphone.connect(this.analyser);
            }

            // 连接到扬声器以便听到自己的声音
            this.analyser.connect(this.audioContext.destination);

            // 显示测试指示器
            const micTestIndicator = document.getElementById('mic-test-indicator');
            if (micTestIndicator) {
                micTestIndicator.classList.remove('hidden');
            }

            // 定期更新音频级别
            this.micTestInterval = setInterval(() => {
                // 检查分析器是否存在
                if (!this.analyser) {
                    console.warn('音频分析器未初始化，跳过音频级别更新');
                    return;
                }

                try {
                    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
                    this.analyser.getByteFrequencyData(dataArray);

                    // 计算平均音量
                    let sum = 0;
                    dataArray.forEach(value => sum += value);
                    const level = Math.round((sum / dataArray.length) / 255 * 100);

                    // 更新UI
                    const micLevel = document.getElementById('mic-level');
                    if (micLevel) {
                        micLevel.style.width = `${level}%`;

                        // 颜色反馈
                        if (level > 70) {
                            micLevel.classList.remove('bg-primary', 'bg-yellow-500');
                            micLevel.classList.add('bg-red-500');
                        } else if (level > 30) {
                            micLevel.classList.remove('bg-primary', 'bg-red-500');
                            micLevel.classList.add('bg-yellow-500');
                        } else {
                            micLevel.classList.remove('bg-yellow-500', 'bg-red-500');
                            micLevel.classList.add('bg-primary');
                        }
                    }

                    // 更新声音波形动画
                    const waveBars = document.querySelectorAll('.sound-wave div');
                    waveBars.forEach((bar, i) => {
                        // 为每个波形条设置不同高度
                        const barLevel = Math.min(100, dataArray[i * 3] / 2);
                        bar.style.height = `${barLevel}%`;
                    });
                } catch (error) {
                    console.error('音频级别更新失败:', error);
                    // 如果出错，停止测试
                    this.stopMicTest();
                }
            }, 100);

            Utils.showNotification('麦克风测试已开始，请说话（您可以听到自己的声音）', 'info');
        } catch (err) {
            console.error('麦克风测试失败:', err);
            Utils.showNotification('测试失败: ' + err.message, 'error');
        }
    }

    // 停止麦克风测试
    stopMicTest() {
        if (this.micTestInterval) {
            clearInterval(this.micTestInterval);
            this.micTestInterval = null;
        }

        if (this.microphone) {
            this.microphone.disconnect();
            this.microphone = null;
        }

        // 停止媒体流
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
            this.mediaStream = null;
        }

        if (this.analyser) {
            this.analyser.disconnect();
            this.analyser = null;
        }

        // 隐藏测试指示器
        const micTestIndicator = document.getElementById('mic-test-indicator');
        if (micTestIndicator) {
            micTestIndicator.classList.add('hidden');
        }

        const micLevel = document.getElementById('mic-level');
        if (micLevel) {
            micLevel.style.width = '0%';
        }

        // 重置波形
        const waveBars = document.querySelectorAll('.sound-wave div');
        waveBars.forEach(bar => {
            bar.style.height = '0%';
        });

        Utils.showNotification('麦克风测试已停止', 'info');
    }

    // 应用声音预设
    applySoundPreset(presetName) {
        const preset = SOUND_PRESETS[presetName];
        if (!preset) return;

        // 更新滑块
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

        // 更新均衡器
        preset.equalizer.forEach((value, index) => {
            const equalizerBar = document.querySelectorAll('.equalizer-bar')[index];
            if (equalizerBar) {
                equalizerBar.style.height = `${value}%`;
                // 转换为增益值 (-24 到 +12 dB)
                const gain = (value - 50) * 0.36; // 50% 对应 0dB
                if (this.biquadFilterNodes[index]) {
                    this.biquadFilterNodes[index].gain.value = gain;
                }
            }
        });

        // 更新预设按钮状态
        const presetButtons = document.querySelectorAll('.preset-btn');
        presetButtons.forEach(btn => {
            btn.classList.remove('active');
        });
        const activeButton = document.querySelector(`[data-preset="${presetName}"]`);
        if (activeButton) {
            activeButton.classList.add('active');
        }

        Utils.showNotification(`已应用 "${preset.name}" 声音预设`, 'info');
    }

    // 更新音频效果设置
    updateAudioEffects(effects) {
        this.audioEffects = { ...effects };
    }

    // 获取当前音频级别
    getAudioLevel() {
        return this.audioLevel;
    }

    // 清理资源
    dispose() {
        this.stopAudioMonitoring();
        this.stopMicTest();
        
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
        
        this.isInitialized = false;
    }
} 