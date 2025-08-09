// 知识库更新通知组件
export class KnowledgeUpdateNotification {
    constructor() {
        this.notificationContainer = null;
        this.isVisible = false;
        this.init();
    }

    // 初始化
    init() {
        this.createNotificationContainer();
        this.bindEvents();
    }

    // 创建通知容器
    createNotificationContainer() {
        this.notificationContainer = document.createElement('div');
        this.notificationContainer.id = 'knowledge-update-notification';
        this.notificationContainer.className = 'knowledge-update-notification';
        this.notificationContainer.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            max-width: 400px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 12px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease-in-out;
            font-family: 'Microsoft YaHei', sans-serif;
            display: none;
        `;

        document.body.appendChild(this.notificationContainer);
    }

    // 绑定事件
    bindEvents() {
        // 监听知识库更新事件
        document.addEventListener('knowledgeBaseUpdated', (event) => {
            this.showUpdateNotification(event.detail);
        });

        // 监听通知事件
        document.addEventListener('showNotification', (event) => {
            this.showNotification(event.detail);
        });
    }

    // 显示知识库更新通知
    showUpdateNotification(updateInfo) {
        const content = `
            <div class="notification-header">
                <h3>🎉 知识库重大更新</h3>
                <button class="close-btn" onclick="this.parentElement.parentElement.parentElement.style.display='none'">×</button>
            </div>
            <div class="notification-content">
                <p><strong>版本：</strong>${updateInfo.version}</p>
                <p><strong>总条目：</strong>${updateInfo.totalEntries}条</p>
                <div class="update-details">
                    <h4>更新内容：</h4>
                    <ul>
                        ${updateInfo.updateNotes.map(note => `<li>${note}</li>`).join('')}
                    </ul>
                </div>
                <div class="category-stats">
                    <div class="stat-item">
                        <span class="stat-number">${updateInfo.categories.traditionalFoods}</span>
                        <span class="stat-label">传统美食</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${updateInfo.categories.traditionalCrafts}</span>
                        <span class="stat-label">传统工艺</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${updateInfo.categories.traditionalOpera}</span>
                        <span class="stat-label">传统戏曲</span>
                    </div>
                </div>
            </div>
            <div class="notification-footer">
                <button class="explore-btn" onclick="this.parentElement.parentElement.style.display='none'">开始探索</button>
            </div>
        `;

        this.notificationContainer.innerHTML = content;
        this.show();
    }

    // 显示通用通知
    showNotification(notification) {
        const content = `
            <div class="notification-header">
                <h3>${notification.title}</h3>
                <button class="close-btn" onclick="this.parentElement.parentElement.parentElement.style.display='none'">×</button>
            </div>
            <div class="notification-content">
                <p>${notification.message}</p>
                ${notification.details ? `
                    <div class="notification-details">
                        ${notification.details.map(detail => `<p>• ${detail}</p>`).join('')}
                    </div>
                ` : ''}
            </div>
        `;

        this.notificationContainer.innerHTML = content;
        this.show();

        // 自动隐藏
        if (notification.duration) {
            setTimeout(() => {
                this.hide();
            }, notification.duration);
        }
    }

    // 显示通知
    show() {
        this.notificationContainer.style.display = 'block';
        setTimeout(() => {
            this.notificationContainer.style.transform = 'translateX(0)';
        }, 100);
        this.isVisible = true;
    }

    // 隐藏通知
    hide() {
        this.notificationContainer.style.transform = 'translateX(100%)';
        setTimeout(() => {
            this.notificationContainer.style.display = 'none';
        }, 300);
        this.isVisible = false;
    }

    // 添加样式
    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .knowledge-update-notification {
                font-size: 14px;
                line-height: 1.5;
            }

            .knowledge-update-notification .notification-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 15px;
            }

            .knowledge-update-notification .notification-header h3 {
                margin: 0;
                font-size: 18px;
                font-weight: bold;
            }

            .knowledge-update-notification .close-btn {
                background: none;
                border: none;
                color: white;
                font-size: 24px;
                cursor: pointer;
                padding: 0;
                width: 30px;
                height: 30px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                transition: background-color 0.2s;
            }

            .knowledge-update-notification .close-btn:hover {
                background-color: rgba(255, 255, 255, 0.2);
            }

            .knowledge-update-notification .notification-content {
                margin-bottom: 15px;
            }

            .knowledge-update-notification .notification-content p {
                margin: 8px 0;
            }

            .knowledge-update-notification .update-details {
                margin: 15px 0;
            }

            .knowledge-update-notification .update-details h4 {
                margin: 0 0 10px 0;
                font-size: 16px;
            }

            .knowledge-update-notification .update-details ul {
                margin: 0;
                padding-left: 20px;
            }

            .knowledge-update-notification .update-details li {
                margin: 5px 0;
            }

            .knowledge-update-notification .category-stats {
                display: flex;
                justify-content: space-around;
                margin: 15px 0;
                padding: 15px 0;
                border-top: 1px solid rgba(255, 255, 255, 0.3);
                border-bottom: 1px solid rgba(255, 255, 255, 0.3);
            }

            .knowledge-update-notification .stat-item {
                text-align: center;
            }

            .knowledge-update-notification .stat-number {
                display: block;
                font-size: 24px;
                font-weight: bold;
                color: #ffd700;
            }

            .knowledge-update-notification .stat-label {
                display: block;
                font-size: 12px;
                opacity: 0.8;
            }

            .knowledge-update-notification .notification-footer {
                text-align: center;
            }

            .knowledge-update-notification .explore-btn {
                background: rgba(255, 255, 255, 0.2);
                border: 1px solid rgba(255, 255, 255, 0.3);
                color: white;
                padding: 8px 20px;
                border-radius: 20px;
                cursor: pointer;
                font-size: 14px;
                transition: all 0.2s;
            }

            .knowledge-update-notification .explore-btn:hover {
                background: rgba(255, 255, 255, 0.3);
                transform: translateY(-1px);
            }

            .knowledge-update-notification .notification-details {
                margin-top: 10px;
                padding-top: 10px;
                border-top: 1px solid rgba(255, 255, 255, 0.3);
            }

            .knowledge-update-notification .notification-details p {
                margin: 5px 0;
                font-size: 12px;
                opacity: 0.9;
            }
        `;
        document.head.appendChild(style);
    }

    // 销毁组件
    destroy() {
        if (this.notificationContainer) {
            document.body.removeChild(this.notificationContainer);
        }
    }
} 