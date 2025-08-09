// 主应用入口文件 - 使用解耦后的语音识别系统
// 导入优化后的模块结构

import { VoiceAssistantApp } from './core/app.js';
import KnowledgeDisplay from './ui/knowledgeDisplay.js';
import { ResourceGallery } from './ui/resourceGallery.js';
import { WordcloudManager } from './ui/wordcloudManager.js';
import { SpeechDiagnostic } from './speech/speechDiagnostic.js';

// 移除可能有问题的修复脚本导入
// import './fix-speech-synthesis.js'; // 导入语音合成修复脚本
// import './fix-interrupted-speech.js'; // 导入语音合成中断修复脚本

// 创建并初始化应用
const app = new VoiceAssistantApp();

// 添加全局错误处理
window.addEventListener('error', (event) => {
    console.error('未捕获的错误:', event.error);
    console.error('错误详情:', {
        message: event.error?.message,
        stack: event.error?.stack,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
    });
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('未处理的Promise拒绝:', event.reason);
});

// 等待DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await app.init();
        console.log('语音助手应用初始化完成');
        
        // 初始化知识库展示模块
        const knowledgeDisplay = new KnowledgeDisplay();
        
        // 初始化资源展示组件
        const resourceGallery = new ResourceGallery();
        
        // 初始化词云图管理器
        const wordcloudManager = new WordcloudManager();
        await wordcloudManager.init();
        
        // 将应用实例挂载到全局，供其他脚本使用
        window.voiceAssistantApp = app;
        window.knowledgeDisplay = knowledgeDisplay;
        window.resourceGallery = resourceGallery;
        window.wordcloudManager = wordcloudManager;
        
        // 初始化语音识别诊断工具
        window.speechDiagnostic = new SpeechDiagnostic();
        
        // 添加语音识别诊断和修复功能到全局
        window.runSpeechDiagnostic = async function() {
            try {
                console.log('🔍 开始语音识别诊断...');
                const results = await window.speechDiagnostic.runFullDiagnostic();
                
                // 显示诊断结果
                showDiagnosticResults(results);
                return results;
            } catch (error) {
                console.error('诊断失败:', error);
                showNotification('诊断失败: ' + error.message, 'error');
            }
        };
        
        window.attemptSpeechFix = async function() {
            try {
                console.log('🔧 开始自动修复...');
                await window.speechDiagnostic.runFullDiagnostic();
                const fixes = await window.speechDiagnostic.attemptAutoFix();
                
                if (fixes.length > 0) {
                    showNotification('修复完成: ' + fixes.join(', '), 'success');
                } else {
                    showNotification('无需修复或修复失败', 'warning');
                }
                
                return fixes;
            } catch (error) {
                console.error('自动修复失败:', error);
                showNotification('自动修复失败: ' + error.message, 'error');
            }
        };
        
        // 初始化侧边栏功能
        initSidebar();
        

        
        // 添加语音识别诊断按钮事件
        const diagnosticBtn = document.getElementById('diagnostic-btn');
        if (diagnosticBtn) {
            diagnosticBtn.addEventListener('click', async () => {
                try {
                    await window.runSpeechDiagnostic();
                } catch (error) {
                    console.error('诊断失败:', error);
                    showNotification('诊断失败: ' + error.message, 'error');
                }
            });
        }
        
    } catch (error) {
        console.error('应用初始化失败:', error);
        // 显示错误通知
        const notification = document.getElementById('notification');
        const message = document.getElementById('notification-message');
        if (notification && message) {
            message.textContent = '应用初始化失败: ' + error.message;
            notification.classList.remove('translate-x-full');
            setTimeout(() => {
                notification.classList.add('translate-x-full');
            }, 5000);
        }
    }
});

// 侧边栏功能初始化
function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebarToggleIcon = document.getElementById('sidebar-toggle-icon');
    const closeSidebar = document.getElementById('close-sidebar');
    
    if (!sidebar || !sidebarToggle || !sidebarToggleIcon || !closeSidebar) {
        console.warn('侧边栏元素未找到');
        return;
    }
    
    // 切换侧边栏状态
    function toggleSidebar() {
        const isActive = sidebar.classList.contains('active');
        
        if (isActive) {
            // 关闭侧边栏
            sidebar.classList.remove('active');
            sidebarToggle.classList.remove('active');
            sidebarToggleIcon.className = 'fa fa-bars text-lg';
        } else {
            // 打开侧边栏
            sidebar.classList.add('active');
            sidebarToggle.classList.add('active');
            sidebarToggleIcon.className = 'fa fa-times text-lg';
        }
    }
    
    // 绑定事件
    sidebarToggle.addEventListener('click', toggleSidebar);
    closeSidebar.addEventListener('click', toggleSidebar);
    
    // 点击外部区域关闭侧边栏（仅在移动端）
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            if (sidebar.classList.contains('active') && 
                !sidebar.contains(e.target) && 
                !sidebarToggle.contains(e.target)) {
                toggleSidebar();
            }
        }
    });
    
    // 响应式处理
    function handleResize() {
        if (window.innerWidth > 768) {
            // 桌面端：侧边栏可以保持打开状态
            if (sidebar.classList.contains('active')) {
                sidebar.style.width = '400px';
            }
        } else {
            // 移动端：侧边栏全屏显示
            if (sidebar.classList.contains('active')) {
                sidebar.style.width = '100%';
            }
        }
    }
    
    window.addEventListener('resize', handleResize);
    handleResize(); // 初始化时调用一次
    
    console.log('侧边栏功能初始化完成');
}

// 导出主应用类供其他模块使用
export { VoiceAssistantApp };

// 显示诊断结果
function showDiagnosticResults(results) {
    // 创建诊断结果模态框
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-semibold text-gray-800">🔍 语音识别诊断结果</h3>
                <button onclick="this.closest('.fixed').remove()" class="text-gray-500 hover:text-gray-700">
                    <i class="fa fa-times text-xl"></i>
                </button>
            </div>
            <div class="space-y-3">
                <div class="flex justify-between">
                    <span class="font-medium">浏览器支持:</span>
                    <span class="${results.browserSupport ? 'text-green-600' : 'text-red-600'}">
                        ${results.browserSupport ? '✅ 支持' : '❌ 不支持'}
                    </span>
                </div>
                <div class="flex justify-between">
                    <span class="font-medium">API可用性:</span>
                    <span class="${results.apiAvailable ? 'text-green-600' : 'text-red-600'}">
                        ${results.apiAvailable ? '✅ 可用' : '❌ 不可用'}
                    </span>
                </div>
                <div class="flex justify-between">
                    <span class="font-medium">权限状态:</span>
                    <span class="${results.permissions ? 'text-green-600' : 'text-red-600'}">
                        ${results.permissions ? '✅ 已授权' : '❌ 未授权'}
                    </span>
                </div>
                <div class="flex justify-between">
                    <span class="font-medium">设备数量:</span>
                    <span class="${results.devices.length > 0 ? 'text-green-600' : 'text-red-600'}">
                        ${results.devices.length} 个
                    </span>
                </div>
                ${results.errors.length > 0 ? `
                    <div class="mt-4">
                        <span class="font-medium text-red-600">发现的问题:</span>
                        <ul class="mt-2 space-y-1">
                            ${results.errors.map(error => `<li class="text-sm text-red-600">• ${error}</li>`).join('')}
                        </ul>
                    </div>
                ` : '<div class="text-green-600 font-medium mt-4">✅ 所有检查通过</div>'}
            </div>
            <div class="mt-6 flex space-x-3">
                <button onclick="window.attemptSpeechFix()" class="flex-1 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
                    🔧 自动修复
                </button>
                <button onclick="this.closest('.fixed').remove()" class="flex-1 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">
                    关闭
                </button>
            </div>
        </div>
    `;

    // 点击背景关闭
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });

    document.body.appendChild(modal);
}

// 显示通知
function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    const messageEl = document.getElementById('notification-message');
    
    if (notification && messageEl) {
        // 设置消息和样式
        messageEl.textContent = message;
        
        // 根据类型设置颜色
        notification.className = 'fixed top-4 right-4 bg-white border-l-4 p-4 rounded shadow-lg transform transition-transform duration-300 z-50';
        
        switch (type) {
            case 'success':
                notification.classList.add('border-green-500');
                break;
            case 'error':
                notification.classList.add('border-red-500');
                break;
            case 'warning':
                notification.classList.add('border-yellow-500');
                break;
            default:
                notification.classList.add('border-blue-500');
        }
        
        // 显示通知
        notification.classList.remove('translate-x-full');
        
        // 3秒后自动隐藏
        setTimeout(() => {
            notification.classList.add('translate-x-full');
        }, 3000);
    } else {
        // 如果没有通知元素，使用alert
        alert(message);
    }
} 