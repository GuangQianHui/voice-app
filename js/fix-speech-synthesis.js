// 语音合成修复脚本
// 这个脚本用于诊断和修复AI不说话的问题

console.log('🔧 开始修复语音合成问题...');

// 1. 检查语音合成API
function checkSpeechSynthesis() {
    console.log('检查语音合成API...');
    
    if (!('speechSynthesis' in window)) {
        console.error('❌ 浏览器不支持语音合成API');
        return false;
    }
    
    console.log('✅ 语音合成API可用');
    return true;
}

// 2. 检查语音列表
function checkVoices() {
    console.log('检查语音列表...');
    
    const synthesis = window.speechSynthesis;
    let voices = synthesis.getVoices();
    
    if (voices.length === 0) {
        console.log('⚠️ 语音列表为空，等待加载...');
        
        // 等待语音列表加载
        synthesis.onvoiceschanged = () => {
            voices = synthesis.getVoices();
            console.log(`✅ 语音列表加载完成，共 ${voices.length} 个语音`);
            
            // 查找中文语音
            const chineseVoices = voices.filter(voice => 
                voice.lang.includes('zh') || 
                voice.lang.includes('cmn')
            );
            
            console.log(`中文语音数量: ${chineseVoices.length}`);
            if (chineseVoices.length > 0) {
                console.log('中文语音列表:', chineseVoices.map(v => `${v.name} (${v.lang})`));
            }
        };
        
        return false;
    }
    
    console.log(`✅ 语音列表已加载，共 ${voices.length} 个语音`);
    return true;
}

// 3. 重置语音合成状态
function resetSpeechSynthesis() {
    console.log('重置语音合成状态...');
    
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        console.log('✅ 语音合成状态已重置');
    }
}

// 4. 强制启用自动朗读
function forceEnableAutoRead() {
    console.log('强制启用自动朗读...');
    
    // 查找语音识别管理器
    if (window.voiceAssistantApp && window.voiceAssistantApp.speechRecognition) {
        const speechRecognition = window.voiceAssistantApp.speechRecognition;
        
        // 强制设置自动朗读为开启
        speechRecognition.currentSettings.autoRead = true;
        
        console.log('✅ 自动朗读已强制启用');
        console.log('当前设置:', speechRecognition.currentSettings);
        
        return true;
    } else {
        console.log('⚠️ 未找到语音识别管理器');
        return false;
    }
}

// 5. 测试语音合成
function testSpeechSynthesis() {
    console.log('测试语音合成...');
    
    if (!('speechSynthesis' in window)) {
        console.error('❌ 语音合成API不可用');
        return;
    }
    
    const testText = '这是一个语音合成测试，如果您能听到这段话，说明语音合成功能正常。';
    
    const utterance = new SpeechSynthesisUtterance(testText);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.85;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    utterance.onstart = () => {
        console.log('✅ 测试语音开始播放');
    };
    
    utterance.onend = () => {
        console.log('✅ 测试语音播放完成');
    };
    
    utterance.onerror = (event) => {
        console.error('❌ 测试语音播放失败:', event.error);
    };
    
    window.speechSynthesis.speak(utterance);
}

// 6. 修复全局状态
function fixGlobalState() {
    console.log('修复全局状态...');
    
    // 确保全局语音状态正确
    if (typeof window.isSpeaking === 'undefined') {
        window.isSpeaking = false;
        console.log('✅ 初始化全局语音状态');
    }
    
    // 确保语音合成API可用
    if ('speechSynthesis' in window) {
        // 重置语音合成状态
        window.speechSynthesis.cancel();
        console.log('✅ 重置语音合成状态');
    }
}

// 7. 主修复函数
function fixSpeechSynthesis() {
    console.log('🚀 开始执行语音合成修复...');
    
    // 步骤1: 检查API
    if (!checkSpeechSynthesis()) {
        console.error('❌ 语音合成API不可用，无法修复');
        return false;
    }
    
    // 步骤2: 修复全局状态
    fixGlobalState();
    
    // 步骤3: 检查语音列表
    checkVoices();
    
    // 步骤4: 强制启用自动朗读
    forceEnableAutoRead();
    
    // 步骤5: 测试语音合成
    setTimeout(() => {
        testSpeechSynthesis();
    }, 1000);
    
    console.log('✅ 语音合成修复完成');
    return true;
}

// 8. 监听语音列表加载
function setupVoiceListListener() {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = () => {
            const voices = window.speechSynthesis.getVoices();
            console.log(`🎵 语音列表已更新，共 ${voices.length} 个语音`);
            
            // 查找中文语音
            const chineseVoices = voices.filter(voice => 
                voice.lang.includes('zh') || 
                voice.lang.includes('cmn')
            );
            
            if (chineseVoices.length > 0) {
                console.log('✅ 找到中文语音:', chineseVoices.map(v => v.name));
            } else {
                console.log('⚠️ 未找到中文语音，将使用默认语音');
            }
        };
    }
}

// 9. 页面加载完成后执行修复
function initFix() {
    console.log('🔧 语音合成修复脚本已加载');
    
    // 设置语音列表监听器
    setupVoiceListListener();
    
    // 延迟执行修复，确保应用已初始化
    setTimeout(() => {
        fixSpeechSynthesis();
    }, 2000);
    
    // 提供手动修复函数
    window.fixSpeechSynthesis = fixSpeechSynthesis;
    window.testSpeechSynthesis = testSpeechSynthesis;
    window.forceEnableAutoRead = forceEnableAutoRead;
    
    console.log('💡 您可以在控制台中使用以下命令:');
    console.log('  - fixSpeechSynthesis() : 执行完整修复');
    console.log('  - testSpeechSynthesis() : 测试语音合成');
    console.log('  - forceEnableAutoRead() : 强制启用自动朗读');
}

// 10. 自动执行
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFix);
} else {
    initFix();
}

// 导出修复函数供其他模块使用
export {
    fixSpeechSynthesis,
    testSpeechSynthesis,
    forceEnableAutoRead,
    checkSpeechSynthesis,
    checkVoices,
    resetSpeechSynthesis
}; 