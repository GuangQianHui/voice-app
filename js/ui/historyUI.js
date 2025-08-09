import { ConversationHistoryManager } from '../managers/conversationHistory.js';

// 对话历史界面管理器
export class HistoryUIManager {
    constructor() {
        this.historyManager = new ConversationHistoryManager();
        this.currentView = 'recent';
        this.init();
    }

    // 初始化
    init() {
        this.createHistoryPanel();
        this.bindEvents();
        this.loadRecentConversations();
    }

    // 创建历史面板
    createHistoryPanel() {
        const mainContainer = document.querySelector('.main-container');
        if (!mainContainer) return;

        // 创建历史面板
        const historyPanel = document.createElement('div');
        historyPanel.id = 'history-panel';
        historyPanel.className = 'fixed inset-y-0 right-0 w-80 bg-white shadow-lg transform translate-x-full transition-transform duration-300 z-50';
        historyPanel.innerHTML = `
            <div class="flex flex-col h-full">
                <!-- 头部 -->
                <div class="flex items-center justify-between p-4 border-b border-gray-200">
                    <h3 class="text-lg font-semibold text-gray-800">对话历史</h3>
                    <button id="close-history" class="text-gray-500 hover:text-gray-700">
                        <i class="fa fa-times text-xl"></i>
                    </button>
                </div>

                <!-- 导航标签 -->
                <div class="flex border-b border-gray-200">
                    <button class="history-tab active px-4 py-2 text-sm font-medium text-blue-600 border-b-2 border-blue-600" data-view="recent">
                        最近对话
                    </button>
                    <button class="history-tab px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700" data-view="search">
                        搜索
                    </button>
                    <button class="history-tab px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700" data-view="statistics">
                        统计
                    </button>
                </div>

                <!-- 内容区域 -->
                <div class="flex-1 overflow-y-auto">
                    <!-- 最近对话视图 -->
                    <div id="recent-view" class="history-view active p-4">
                        <div id="recent-conversations"></div>
                    </div>

                    <!-- 搜索视图 -->
                    <div id="search-view" class="history-view hidden p-4">
                        <div class="mb-4">
                            <input type="text" id="search-input" placeholder="搜索对话内容..." 
                                   class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                        <div id="search-results"></div>
                    </div>

                    <!-- 统计视图 -->
                    <div id="statistics-view" class="history-view hidden p-4">
                        <div id="statistics-content"></div>
                    </div>
                </div>

                <!-- 底部操作 -->
                <div class="p-4 border-t border-gray-200">
                    <div class="flex space-x-2">
                        <button id="export-history" class="flex-1 px-3 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600">
                            导出历史
                        </button>
                        <button id="clear-history" class="flex-1 px-3 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600">
                            清空历史
                        </button>
                    </div>
                </div>
            </div>
        `;

        mainContainer.appendChild(historyPanel);

        // 创建历史按钮
        this.createHistoryButton();
    }

    // 创建历史按钮
    createHistoryButton() {
        const controlsContainer = document.querySelector('.controls-container');
        if (!controlsContainer) return;

        const historyButton = document.createElement('button');
        historyButton.id = 'history-button';
        historyButton.className = 'bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center space-x-2';
        historyButton.innerHTML = `
            <i class="fa fa-history"></i>
            <span>历史</span>
        `;

        controlsContainer.appendChild(historyButton);
    }

    // 绑定事件
    bindEvents() {
        // 历史按钮点击
        document.addEventListener('click', (e) => {
            if (e.target.closest('#history-button')) {
                this.toggleHistoryPanel();
            }
            if (e.target.closest('#close-history')) {
                this.hideHistoryPanel();
            }
        });

        // 标签切换
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('history-tab')) {
                this.switchView(e.target.dataset.view);
            }
        });

        // 搜索功能 - 添加防抖
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            let searchTimeout;
            searchInput.addEventListener('input', (e) => {
                // 清除之前的定时器
                clearTimeout(searchTimeout);
                // 设置新的定时器，300ms后执行搜索
                searchTimeout = setTimeout(() => {
                    this.performSearch(e.target.value);
                }, 300);
            });
        }

        // 导出历史
        document.addEventListener('click', (e) => {
            if (e.target.closest('#export-history')) {
                this.exportHistory();
            }
        });

        // 清空历史
        document.addEventListener('click', (e) => {
            if (e.target.closest('#clear-history')) {
                this.clearHistory();
            }
        });
    }

    // 切换历史面板显示
    toggleHistoryPanel() {
        const panel = document.getElementById('history-panel');
        if (panel) {
            panel.classList.toggle('translate-x-full');
        }
    }

    // 隐藏历史面板
    hideHistoryPanel() {
        const panel = document.getElementById('history-panel');
        if (panel) {
            panel.classList.add('translate-x-full');
        }
    }

    // 切换视图
    switchView(view) {
        this.currentView = view;
        
        // 更新标签状态
        document.querySelectorAll('.history-tab').forEach(tab => {
            tab.classList.remove('active', 'text-blue-600', 'border-blue-600');
            tab.classList.add('text-gray-500');
        });
        
        const activeTab = document.querySelector(`[data-view="${view}"]`);
        if (activeTab) {
            activeTab.classList.add('active', 'text-blue-600', 'border-blue-600');
            activeTab.classList.remove('text-gray-500');
        }

        // 更新视图
        document.querySelectorAll('.history-view').forEach(view => {
            view.classList.add('hidden');
        });
        
        const activeView = document.getElementById(`${view}-view`);
        if (activeView) {
            activeView.classList.remove('hidden');
        }

        // 加载对应内容
        switch (view) {
            case 'recent':
                this.loadRecentConversations();
                break;
            case 'search':
                this.loadSearchView();
                break;
            case 'statistics':
                this.loadStatistics();
                break;
        }
    }

    // 加载最近对话
    loadRecentConversations() {
        const container = document.getElementById('recent-conversations');
        if (!container) return;

        const conversations = this.historyManager.getRecentConversations(20);
        
        if (conversations.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">暂无对话历史</p>';
            return;
        }

        container.innerHTML = conversations.map(entry => `
            <div class="conversation-item mb-4 p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                <div class="flex items-start space-x-3">
                    <div class="flex-shrink-0">
                        <div class="w-8 h-8 rounded-full ${entry.type === 'user' ? 'bg-purple-500' : 'bg-blue-500'} flex items-center justify-center text-white text-xs">
                            ${entry.type === 'user' ? '您' : 'AI'}
                        </div>
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="text-sm text-gray-600 mb-1">
                            ${entry.date} ${entry.time}
                        </div>
                        <div class="text-sm text-gray-800">
                            ${entry.message}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // 加载搜索视图
    loadSearchView() {
        const container = document.getElementById('search-results');
        if (!container) return;

        container.innerHTML = '<p class="text-gray-500 text-center py-8">输入关键词开始搜索</p>';
    }

    // 执行搜索 - 优化DOM操作
    performSearch(keyword) {
        const container = document.getElementById('search-results');
        if (!container) return;

        // 如果关键词为空，显示初始状态
        if (!keyword.trim()) {
            if (container.innerHTML !== '<p class="text-gray-500 text-center py-8">输入关键词开始搜索</p>') {
                container.innerHTML = '<p class="text-gray-500 text-center py-8">输入关键词开始搜索</p>';
            }
            return;
        }

        const results = this.historyManager.searchConversations(keyword);
        
        // 创建新的内容
        let newContent;
        if (results.length === 0) {
            newContent = '<p class="text-gray-500 text-center py-8">未找到相关对话</p>';
        } else {
            newContent = results.map(entry => `
                <div class="conversation-item mb-4 p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div class="flex items-start space-x-3">
                        <div class="flex-shrink-0">
                            <div class="w-8 h-8 rounded-full ${entry.type === 'user' ? 'bg-purple-500' : 'bg-blue-500'} flex items-center justify-center text-white text-xs">
                                ${entry.type === 'user' ? '您' : 'AI'}
                            </div>
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="text-sm text-gray-600 mb-1">
                                ${entry.date} ${entry.time}
                            </div>
                            <div class="text-sm text-gray-800">
                                ${this.highlightKeyword(entry.message, keyword)}
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');
        }

        // 只有当内容真正改变时才更新DOM
        if (container.innerHTML !== newContent) {
            container.innerHTML = newContent;
        }
    }

    // 高亮关键词
    highlightKeyword(text, keyword) {
        const regex = new RegExp(`(${keyword})`, 'gi');
        return text.replace(regex, '<mark class="bg-yellow-200">$1</mark>');
    }

    // 加载统计信息
    loadStatistics() {
        const container = document.getElementById('statistics-content');
        if (!container) return;

        const stats = this.historyManager.getStatistics();
        const interests = this.historyManager.getUserInterests();
        const topics = this.historyManager.getPopularTopics();

        container.innerHTML = `
            <div class="space-y-6">
                <!-- 基本统计 -->
                <div class="bg-blue-50 p-4 rounded-lg">
                    <h4 class="font-semibold text-blue-800 mb-3">基本统计</h4>
                    <div class="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <div class="text-gray-600">总对话数</div>
                            <div class="text-2xl font-bold text-blue-600">${stats.totalMessages}</div>
                        </div>
                        <div>
                            <div class="text-gray-600">对话天数</div>
                            <div class="text-2xl font-bold text-blue-600">${stats.conversationDays}</div>
                        </div>
                        <div>
                            <div class="text-gray-600">用户消息</div>
                            <div class="text-lg font-semibold text-purple-600">${stats.userMessages}</div>
                        </div>
                        <div>
                            <div class="text-gray-600">AI回复</div>
                            <div class="text-lg font-semibold text-green-600">${stats.assistantMessages}</div>
                        </div>
                    </div>
                </div>

                <!-- 用户兴趣 -->
                ${interests.length > 0 ? `
                <div class="bg-green-50 p-4 rounded-lg">
                    <h4 class="font-semibold text-green-800 mb-3">您的兴趣</h4>
                    <div class="space-y-2">
                        ${interests.map(interest => `
                            <div class="flex justify-between items-center">
                                <span class="text-sm text-gray-700">${interest.interest}</span>
                                <span class="text-sm font-semibold text-green-600">${interest.count}次</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                ` : ''}

                <!-- 热门话题 -->
                ${topics.length > 0 ? `
                <div class="bg-yellow-50 p-4 rounded-lg">
                    <h4 class="font-semibold text-yellow-800 mb-3">热门话题</h4>
                    <div class="space-y-2">
                        ${topics.map(topic => `
                            <div class="flex justify-between items-center">
                                <span class="text-sm text-gray-700">${topic.topic}</span>
                                <span class="text-sm font-semibold text-yellow-600">${topic.count}次</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                ` : ''}
            </div>
        `;
    }

    // 导出历史
    exportHistory() {
        const data = this.historyManager.exportHistory();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `heritage_conversation_history_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        alert('对话历史已导出！');
    }

    // 清空历史
    clearHistory() {
        if (confirm('确定要清空所有对话历史吗？此操作不可恢复。')) {
            this.historyManager.clearHistory();
            this.loadRecentConversations();
            alert('对话历史已清空！');
        }
    }

    // 刷新当前视图
    refresh() {
        this.switchView(this.currentView);
    }
} 