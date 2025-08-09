import { RecommendationSystem } from '../managers/recommendationSystem.js';

// 智能提示界面管理器
export class SmartTipsManager {
    constructor() {
        this.recommendationSystem = new RecommendationSystem();
        this.currentTips = [];
        this.isVisible = false;
        this.init();
    }

    // 初始化
    init() {
        this.createTipsPanel();
        this.bindEvents();
        this.updateTips();
    }

    // 创建提示面板
    createTipsPanel() {
        const mainContainer = document.querySelector('.main-container');
        if (!mainContainer) return;

        // 创建提示面板
        const tipsPanel = document.createElement('div');
        tipsPanel.id = 'smart-tips-panel';
        tipsPanel.className = 'fixed bottom-4 left-4 right-4 bg-white rounded-lg shadow-lg border border-gray-200 transform translate-y-full transition-transform duration-300 z-40';
        tipsPanel.innerHTML = `
            <div class="p-4">
                <div class="flex items-center justify-between mb-3">
                    <h4 class="text-lg font-semibold text-gray-800 flex items-center">
                        <i class="fa fa-lightbulb text-yellow-500 mr-2"></i>
                        智能提示
                    </h4>
                    <button id="close-tips" class="text-gray-500 hover:text-gray-700">
                        <i class="fa fa-times"></i>
                    </button>
                </div>
                
                <div id="tips-content" class="space-y-3">
                    <!-- 提示内容将在这里动态生成 -->
                </div>
            </div>
        `;

        mainContainer.appendChild(tipsPanel);

        // 创建提示按钮
        this.createTipsButton();
    }

    // 创建提示按钮
    createTipsButton() {
        const controlsContainer = document.querySelector('.controls-container');
        if (!controlsContainer) return;

        const tipsButton = document.createElement('button');
        tipsButton.id = 'tips-button';
        tipsButton.className = 'bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center space-x-2';
        tipsButton.innerHTML = `
            <i class="fa fa-lightbulb"></i>
            <span>提示</span>
        `;

        controlsContainer.appendChild(tipsButton);
    }

    // 绑定事件
    bindEvents() {
        // 提示按钮点击
        document.addEventListener('click', (e) => {
            if (e.target.closest('#tips-button')) {
                this.toggleTipsPanel();
            }
            if (e.target.closest('#close-tips')) {
                this.hideTipsPanel();
            }
        });
    }

    // 切换提示面板显示
    toggleTipsPanel() {
        const panel = document.getElementById('smart-tips-panel');
        if (panel) {
            this.isVisible = !this.isVisible;
            if (this.isVisible) {
                panel.classList.remove('translate-y-full');
                this.updateTips();
            } else {
                panel.classList.add('translate-y-full');
            }
        }
    }

    // 更新提示内容
    updateTips() {
        const container = document.getElementById('tips-content');
        if (!container) return;

        const recommendations = this.recommendationSystem.getPersonalizedRecommendations();
        this.currentTips = [];

        let tipsHTML = '';

        // 添加对话建议
        if (recommendations.suggestions.length > 0) {
            tipsHTML += `
                <div class="tip-section">
                    <h5 class="text-sm font-medium text-gray-700 mb-2">对话建议</h5>
                    <div class="space-y-2">
            `;

            recommendations.suggestions.slice(0, 3).forEach(suggestion => {
                this.currentTips.push(suggestion);
                tipsHTML += `
                    <div class="tip-item cursor-pointer p-2 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors duration-200" data-tip="${suggestion}">
                        <div class="text-sm text-gray-800">${suggestion}</div>
                    </div>
                `;
            });

            tipsHTML += `
                    </div>
                </div>
            `;
        }

        // 如果没有推荐，显示默认提示
        if (this.currentTips.length === 0) {
            tipsHTML = `
                <div class="text-center py-4">
                    <div class="text-gray-500 mb-2">开始对话后，我会为您提供个性化建议</div>
                    <div class="text-sm text-gray-400">试试问我："北京烤鸭有什么特色？"</div>
                </div>
            `;
        }

        container.innerHTML = tipsHTML;
    }

    // 隐藏提示面板
    hideTipsPanel() {
        const panel = document.getElementById('smart-tips-panel');
        if (panel) {
            panel.classList.add('translate-y-full');
            this.isVisible = false;
        }
    }
} 