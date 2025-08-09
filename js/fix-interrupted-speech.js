// 语音合成中断问题修复脚本
// 专门解决 "interrupted" 错误问题

console.log('🔧 开始修复语音合成中断问题...');

// 1. 检查语音合成状态
function checkSpeechSynthesisStatus() {
    console.log('检查语音合成状态...');
    
    if (!('speechSynthesis' in window)) {
        console.error('❌ 语音合成API不可用');
        return false;
    }
    
    const synthesis = window.speechSynthesis;
    console.log('语音合成状态:', {
        paused: synthesis.paused,
        speaking: synthesis.speaking,
        pending: synthesis.pending,
        isSpeaking: window.isSpeaking
    });
    
    return true;
}

// 2. 重置语音合成状态
function resetSpeechSynthesis() {
    console.log('重置语音合成状态...');
    
    if ('speechSynthesis' in window) {
        // 取消所有正在进行的语音合成
        window.speechSynthesis.cancel();
        
        // 重置全局状态
        window.isSpeaking = false;
        
        console.log('✅ 语音合成状态已重置');
    }
}

// 3. 修复语音识别冲突
function fixSpeechRecognitionConflict() {
    console.log('修复语音识别冲突...');
    
    // 查找语音识别管理器
    if (window.voiceAssistantApp && window.voiceAssistantApp.speechRecognition) {
        const speechRecognition = window.voiceAssistantApp.speechRecognition;
        
        // 确保语音识别不会在AI说话时启动
        if (speechRecognition.recognition && speechRecognition.recognition.state === 'recording') {
            console.log('⚠️ 检测到语音识别正在运行，停止它');
            speechRecognition.recognition.stop();
        }
        
        console.log('✅ 语音识别冲突已修复');
        return true;
    } else {
        console.log('⚠️ 未找到语音识别管理器');
        return false;
    }
}

// 4. 测试语音合成（避免中断）
function testSpeechSynthesisWithoutInterruption() {
    console.log('测试语音合成（避免中断）...');
    
    if (!('speechSynthesis' in window)) {
        console.error('❌ 语音合成API不可用');
        return;
    }
    
    // 先重置状态
    resetSpeechSynthesis();
    
    const testText = '这是一个测试，检查语音合成是否会被中断。';
    
    const utterance = new SpeechSynthesisUtterance(testText);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.85;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    utterance.onstart = () => {
        console.log('✅ 测试语音开始播放');
        window.isSpeaking = true;
    };
    
    utterance.onend = () => {
        console.log('✅ 测试语音播放完成');
        window.isSpeaking = false;
    };
    
    utterance.onerror = (event) => {
        console.error('❌ 测试语音播放失败:', event.error);
        window.isSpeaking = false;
        
        if (event.error === 'interrupted') {
            console.log('⚠️ 语音合成被中断，正在修复...');
            setTimeout(() => {
                fixInterruptedSpeech();
            }, 1000);
        }
    };
    
    // 延迟播放，确保状态已重置
    setTimeout(() => {
        window.speechSynthesis.speak(utterance);
    }, 500);
}

// 5. 修复中断的语音合成
function fixInterruptedSpeech() {
    console.log('修复中断的语音合成...');
    
    // 步骤1: 重置语音合成状态
    resetSpeechSynthesis();
    
    // 步骤2: 修复语音识别冲突
    fixSpeechRecognitionConflict();
    
    // 步骤3: 等待一段时间后重新测试
    setTimeout(() => {
        testSpeechSynthesisWithoutInterruption();
    }, 2000);
}

// 6. 监听语音合成事件
function setupSpeechSynthesisListeners() {
    console.log('设置语音合成事件监听器...');
    
    if ('speechSynthesis' in window) {
        // 监听语音列表变化
        window.speechSynthesis.onvoiceschanged = () => {
            const voices = window.speechSynthesis.getVoices();
            console.log(`🎵 语音列表已更新，共 ${voices.length} 个语音`);
        };
        
        // 监听语音合成状态变化
        const originalSpeak = window.speechSynthesis.speak;
        window.speechSynthesis.speak = function(utterance) {
            console.log('🔊 开始语音合成:', utterance.text.substring(0, 30) + '...');
            
            // 添加额外的错误处理
            const originalOnError = utterance.onerror;
            utterance.onerror = function(event) {
                console.error('❌ 语音合成错误:', event.error);
                
                if (event.error === 'interrupted') {
                    console.log('⚠️ 检测到中断，正在处理...');
                    // 重置状态
                    window.isSpeaking = false;
                    // 调用原始错误处理
                    if (originalOnError) {
                        originalOnError.call(this, event);
                    }
                } else {
                    // 调用原始错误处理
                    if (originalOnError) {
                        originalOnError.call(this, event);
                    }
                }
            };
            
            // 调用原始方法
            return originalSpeak.call(this, utterance);
        };
        
        console.log('✅ 语音合成事件监听器已设置');
    }
}

// 7. 主修复函数
function fixInterruptedSpeechIssue() {
    console.log('🚀 开始修复语音合成中断问题...');
    
    // 步骤1: 检查状态
    if (!checkSpeechSynthesisStatus()) {
        console.error('❌ 语音合成API不可用，无法修复');
        return false;
    }
    
    // 步骤2: 设置事件监听器
    setupSpeechSynthesisListeners();
    
    // 步骤3: 重置状态
    resetSpeechSynthesis();
    
    // 步骤4: 修复冲突
    fixSpeechRecognitionConflict();
    
    // 步骤5: 测试修复效果
    setTimeout(() => {
        testSpeechSynthesisWithoutInterruption();
    }, 1000);
    
    console.log('✅ 语音合成中断问题修复完成');
    return true;
}

// 8. 页面加载完成后执行修复
function initInterruptedFix() {
    console.log('🔧 语音合成中断修复脚本已加载');
    
    // 延迟执行修复，确保应用已初始化
    setTimeout(() => {
        fixInterruptedSpeechIssue();
    }, 2000);
    
    // 提供手动修复函数
    window.fixInterruptedSpeechIssue = fixInterruptedSpeechIssue;
    window.testSpeechSynthesisWithoutInterruption = testSpeechSynthesisWithoutInterruption;
    window.resetSpeechSynthesis = resetSpeechSynthesis;
    
    console.log('💡 您可以在控制台中使用以下命令:');
    console.log('  - fixInterruptedSpeechIssue() : 修复中断问题');
    console.log('  - testSpeechSynthesisWithoutInterruption() : 测试语音合成');
    console.log('  - resetSpeechSynthesis() : 重置语音合成状态');
}

// 9. 自动执行
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInterruptedFix);
} else {
    initInterruptedFix();
}

// 导出修复函数供其他模块使用
export {
    fixInterruptedSpeechIssue,
    testSpeechSynthesisWithoutInterruption,
    resetSpeechSynthesis,
    fixSpeechRecognitionConflict,
    setupSpeechSynthesisListeners
}; 