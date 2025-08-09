// 音频工具函数类
export class AudioUtils {
    // 创建音频上下文
    static createAudioContext() {
        return new (window.AudioContext || window.webkitAudioContext)();
    }

    // 创建音频分析器
    static createAnalyser(audioContext, fftSize = 256) {
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = fftSize;
        return analyser;
    }

    // 创建音频增益节点
    static createGain(audioContext, value = 1.0) {
        const gain = audioContext.createGain();
        gain.gain.value = value;
        return gain;
    }

    // 创建音频滤波器
    static createBiquadFilter(audioContext, type = 'lowpass', frequency = 1000) {
        const filter = audioContext.createBiquadFilter();
        filter.type = type;
        filter.frequency.value = frequency;
        return filter;
    }

    // 计算音频级别
    static calculateAudioLevel(analyser) {
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(dataArray);
        
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
        }
        
        return sum / dataArray.length;
    }

    // 应用音频效果
    static applyAudioEffect(audioContext, source, effectType, params = {}) {
        switch (effectType) {
            case 'noiseReduction':
                return this.applyNoiseReduction(audioContext, source, params);
            case 'echoCancellation':
                return this.applyEchoCancellation(audioContext, source, params);
            case 'voiceEnhancement':
                return this.applyVoiceEnhancement(audioContext, source, params);
            default:
                return source;
        }
    }

    // 应用降噪效果
    static applyNoiseReduction(audioContext, source, params = {}) {
        const filter = this.createBiquadFilter(audioContext, 'highpass', params.frequency || 80);
        source.connect(filter);
        return filter;
    }

    // 应用回声消除
    static applyEchoCancellation(audioContext, source, params = {}) {
        const delay = audioContext.createDelay(params.delayTime || 0.1);
        const gain = this.createGain(audioContext, params.feedback || 0.3);
        
        delay.delayTime.value = params.delayTime || 0.1;
        gain.gain.value = params.feedback || 0.3;
        
        source.connect(delay);
        delay.connect(gain);
        gain.connect(delay);
        
        return delay;
    }

    // 应用语音增强
    static applyVoiceEnhancement(audioContext, source, params = {}) {
        const filter = this.createBiquadFilter(audioContext, 'peaking', params.frequency || 2000);
        filter.Q.value = params.Q || 1;
        filter.gain.value = params.gain || 3;
        
        source.connect(filter);
        return filter;
    }

    // 创建均衡器
    static createEqualizer(audioContext, frequencies, gains) {
        const filters = [];
        
        frequencies.forEach((freq, index) => {
            const filter = this.createBiquadFilter(audioContext, 'peaking', freq);
            filter.gain.value = gains[index] || 0;
            filters.push(filter);
        });
        
        return filters;
    }

    // 连接音频节点链
    static connectAudioChain(nodes) {
        for (let i = 0; i < nodes.length - 1; i++) {
            nodes[i].connect(nodes[i + 1]);
        }
        return nodes[nodes.length - 1];
    }

    // 获取音频设备信息
    static async getAudioDevices() {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            return devices.filter(device => device.kind === 'audioinput');
        } catch (error) {
            console.error('获取音频设备失败:', error);
            return [];
        }
    }

    // 检查音频权限
    static async checkAudioPermission() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop());
            return true;
        } catch (error) {
            console.error('音频权限检查失败:', error);
            return false;
        }
    }

    // 格式化音频时间
    static formatAudioTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    // 计算音频频谱
    static getAudioSpectrum(analyser) {
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(dataArray);
        return Array.from(dataArray);
    }
}

// 导出音频工具实例
export const audioUtils = new AudioUtils(); 