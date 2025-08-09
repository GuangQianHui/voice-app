// 语音识别诊断工具
export class SpeechDiagnostic {
    constructor() {
        this.diagnosticResults = {
            browserSupport: false,
            apiAvailable: false,
            permissions: false,
            devices: [],
            errors: []
        };
    }

    // 运行完整诊断
    async runFullDiagnostic() {
        console.log('🔍 开始语音识别诊断...');
        
        this.diagnosticResults = {
            browserSupport: false,
            apiAvailable: false,
            permissions: false,
            devices: [],
            errors: []
        };

        // 1. 检查浏览器支持
        await this.checkBrowserSupport();
        
        // 2. 检查API可用性
        await this.checkApiAvailability();
        
        // 3. 检查权限
        await this.checkPermissions();
        
        // 4. 检查设备
        await this.checkDevices();
        
        // 5. 生成诊断报告
        this.generateReport();
        
        return this.diagnosticResults;
    }

    // 检查浏览器支持
    async checkBrowserSupport() {
        try {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.diagnosticResults.browserSupport = !!SpeechRecognition;
            
            if (this.diagnosticResults.browserSupport) {
                console.log('✅ 浏览器支持语音识别API');
            } else {
                console.log('❌ 浏览器不支持语音识别API');
                this.diagnosticResults.errors.push('浏览器不支持语音识别API');
            }
        } catch (error) {
            console.error('检查浏览器支持时出错:', error);
            this.diagnosticResults.errors.push(`浏览器支持检查失败: ${error.message}`);
        }
    }

    // 检查API可用性
    async checkApiAvailability() {
        try {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            
            if (!SpeechRecognition) {
                this.diagnosticResults.apiAvailable = false;
                this.diagnosticResults.errors.push('语音识别API不可用');
                return;
            }

            // 尝试创建识别实例
            const recognition = new SpeechRecognition();
            this.diagnosticResults.apiAvailable = true;
            console.log('✅ 语音识别API可用');
            
        } catch (error) {
            console.error('检查API可用性时出错:', error);
            this.diagnosticResults.apiAvailable = false;
            this.diagnosticResults.errors.push(`API可用性检查失败: ${error.message}`);
        }
    }

    // 检查权限
    async checkPermissions() {
        try {
            if (!navigator.permissions) {
                console.log('⚠️ 浏览器不支持权限API，尝试直接获取权限');
                this.diagnosticResults.permissions = await this.requestPermissionDirectly();
                return;
            }

            const permissionStatus = await navigator.permissions.query({ name: 'microphone' });
            
            switch (permissionStatus.state) {
                case 'granted':
                    this.diagnosticResults.permissions = true;
                    console.log('✅ 麦克风权限已授予');
                    break;
                case 'denied':
                    this.diagnosticResults.permissions = false;
                    console.log('❌ 麦克风权限被拒绝');
                    this.diagnosticResults.errors.push('麦克风权限被拒绝，请在浏览器设置中启用');
                    break;
                case 'prompt':
                    this.diagnosticResults.permissions = false;
                    console.log('⚠️ 麦克风权限需要用户确认');
                    this.diagnosticResults.errors.push('需要用户确认麦克风权限');
                    break;
            }
        } catch (error) {
            console.error('检查权限时出错:', error);
            this.diagnosticResults.errors.push(`权限检查失败: ${error.message}`);
        }
    }

    // 直接请求权限
    async requestPermissionDirectly() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop());
            console.log('✅ 直接权限请求成功');
            return true;
        } catch (error) {
            console.error('直接权限请求失败:', error);
            this.diagnosticResults.errors.push(`直接权限请求失败: ${error.message}`);
            return false;
        }
    }

    // 检查设备
    async checkDevices() {
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
                console.log('⚠️ 浏览器不支持设备枚举API');
                this.diagnosticResults.errors.push('浏览器不支持设备枚举API');
                return;
            }

            const devices = await navigator.mediaDevices.enumerateDevices();
            const audioInputs = devices.filter(device => device.kind === 'audioinput');
            
            this.diagnosticResults.devices = audioInputs.map(device => ({
                id: device.deviceId,
                label: device.label || '未知设备',
                isDefault: device.deviceId === 'default'
            }));

            console.log(`✅ 检测到 ${audioInputs.length} 个音频输入设备`);
            
            if (audioInputs.length === 0) {
                this.diagnosticResults.errors.push('未检测到音频输入设备');
            }
        } catch (error) {
            console.error('检查设备时出错:', error);
            this.diagnosticResults.errors.push(`设备检查失败: ${error.message}`);
        }
    }

    // 生成诊断报告
    generateReport() {
        console.log('\n📊 语音识别诊断报告');
        console.log('='.repeat(50));
        
        console.log(`浏览器支持: ${this.diagnosticResults.browserSupport ? '✅' : '❌'}`);
        console.log(`API可用性: ${this.diagnosticResults.apiAvailable ? '✅' : '❌'}`);
        console.log(`权限状态: ${this.diagnosticResults.permissions ? '✅' : '❌'}`);
        console.log(`设备数量: ${this.diagnosticResults.devices.length}`);
        
        if (this.diagnosticResults.devices.length > 0) {
            console.log('检测到的设备:');
            this.diagnosticResults.devices.forEach((device, index) => {
                console.log(`  ${index + 1}. ${device.label} ${device.isDefault ? '(默认)' : ''}`);
            });
        }
        
        if (this.diagnosticResults.errors.length > 0) {
            console.log('\n❌ 发现的问题:');
            this.diagnosticResults.errors.forEach((error, index) => {
                console.log(`  ${index + 1}. ${error}`);
            });
        } else {
            console.log('\n✅ 所有检查通过，语音识别应该可以正常工作');
        }
        
        console.log('='.repeat(50));
    }

    // 获取修复建议
    getFixSuggestions() {
        const suggestions = [];
        
        if (!this.diagnosticResults.browserSupport) {
            suggestions.push({
                type: 'critical',
                message: '浏览器不支持语音识别API',
                solution: '请使用Chrome、Edge、Safari等现代浏览器'
            });
        }
        
        if (!this.diagnosticResults.apiAvailable) {
            suggestions.push({
                type: 'critical',
                message: '语音识别API不可用',
                solution: '请检查浏览器设置，确保启用了语音识别功能'
            });
        }
        
        if (!this.diagnosticResults.permissions) {
            suggestions.push({
                type: 'warning',
                message: '麦克风权限未授予',
                solution: '请点击麦克风按钮并允许浏览器访问麦克风'
            });
        }
        
        if (this.diagnosticResults.devices.length === 0) {
            suggestions.push({
                type: 'warning',
                message: '未检测到音频设备',
                solution: '请检查麦克风连接，或尝试刷新页面'
            });
        }
        
        return suggestions;
    }

    // 自动修复尝试
    async attemptAutoFix() {
        console.log('🔧 尝试自动修复...');
        
        const fixes = [];
        
        // 尝试请求权限
        if (!this.diagnosticResults.permissions) {
            try {
                console.log('尝试请求麦克风权限...');
                const granted = await this.requestPermissionDirectly();
                if (granted) {
                    this.diagnosticResults.permissions = true;
                    fixes.push('✅ 成功获取麦克风权限');
                }
            } catch (error) {
                console.log('自动权限请求失败:', error.message);
            }
        }
        
        // 重新检测设备
        if (this.diagnosticResults.devices.length === 0) {
            try {
                console.log('重新检测音频设备...');
                await this.checkDevices();
                if (this.diagnosticResults.devices.length > 0) {
                    fixes.push('✅ 重新检测到音频设备');
                }
            } catch (error) {
                console.log('重新检测设备失败:', error.message);
            }
        }
        
        return fixes;
    }
}

// 全局诊断函数
window.runSpeechDiagnostic = async function() {
    const diagnostic = new SpeechDiagnostic();
    const results = await diagnostic.runFullDiagnostic();
    
    // 显示结果
    const statusDiv = document.getElementById('diagnostic-status');
    if (statusDiv) {
        statusDiv.innerHTML = `
            <h3>诊断结果</h3>
            <p>浏览器支持: ${results.browserSupport ? '✅' : '❌'}</p>
            <p>API可用性: ${results.apiAvailable ? '✅' : '❌'}</p>
            <p>权限状态: ${results.permissions ? '✅' : '❌'}</p>
            <p>设备数量: ${results.devices.length}</p>
            ${results.errors.length > 0 ? `<p>错误: ${results.errors.join(', ')}</p>` : ''}
        `;
    }
    
    return results;
};

// 自动修复函数
window.attemptSpeechFix = async function() {
    const diagnostic = new SpeechDiagnostic();
    await diagnostic.runFullDiagnostic();
    const fixes = await diagnostic.attemptAutoFix();
    
    console.log('修复结果:', fixes);
    return fixes;
};





