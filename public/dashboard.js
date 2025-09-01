class DashboardManager {
    constructor() {
        this.currentViewPointId = null;
        this.currentUser = null;
        this.users = [];
        this.init();
    }

    async init() {
        await this.checkAuthStatus();
        await this.loadUsers();
        await this.loadViewPoints();
        this.setupEventListeners();
    }

    async checkAuthStatus() {
        try {
            const response = await fetch('/api/current-user', {
                credentials: 'include'
            });
            const result = await response.json();
            
            if (!result.loggedIn) {
                window.location.href = '/login';
                return;
            }
            
            this.currentUser = result;
            document.getElementById('current-user').textContent = `Logged in as: ${result.username}`;
            document.getElementById('user-welcome').textContent = `Welcome back, ${result.username}!`;
        } catch (error) {
            console.error('Auth check failed:', error);
            window.location.href = '/login';
        }
    }

    setupEventListeners() {
        // Logout button
        document.getElementById('logout-btn').addEventListener('click', () => {
            this.logout();
        });

        // Add ViewPoint button
        document.getElementById('add-viewpoint-btn').addEventListener('click', () => {
            this.showViewPointForm();
        });

        // Cancel form button
        document.getElementById('cancel-form-btn').addEventListener('click', () => {
            this.hideViewPointForm();
        });

        // ViewPoint form submission
        document.getElementById('viewpoint-form-element').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveViewPoint();
        });

        // Comment form submission
        document.getElementById('comment-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addComment();
        });

        // Modal close button for comments modal
        document.querySelector('#comments-modal .close').addEventListener('click', () => {
            this.closeCommentsModal();
        });

        // Close modal when clicking outside
        document.getElementById('comments-modal').addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeCommentsModal();
            }
        });

        // Keyboard support for modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (document.getElementById('image-modal').style.display === 'block') {
                    this.closeImageModal();
                }
                if (document.getElementById('comments-modal').style.display === 'block') {
                    this.closeCommentsModal();
                }
            }
        });
    }

    async logout() {
        try {
            const response = await fetch('/api/logout', {
                method: 'POST',
                credentials: 'include'
            });

            if (response.ok) {
                this.showSuccess('Logged out successfully');
                setTimeout(() => {
                    window.location.href = '/login';
                }, 1000);
            } else {
                this.showError('Logout failed');
            }
        } catch (error) {
            console.error('Logout error:', error);
            this.showError('Logout failed');
        }
    }

    async loadUsers() {
        try {
            const response = await fetch('/api/users', {
                credentials: 'include'
            });
            this.users = await response.json();
            this.populateUserSelect();
        } catch (error) {
            console.error('Error loading users:', error);
            this.showError('Failed to load users');
        }
    }

    populateUserSelect() {
        const select = document.getElementById('comment-user');
        select.innerHTML = '<option value="">Select user</option>';
        this.users.forEach(user => {
            const option = document.createElement('option');
            option.value = user.id;
            option.textContent = user.username;
            select.appendChild(option);
        });
    }

    async loadViewPoints() {
        try {
            const response = await fetch('/api/viewpoints', {
                credentials: 'include'
            });
            const viewpoints = await response.json();
            this.renderViewPointsList(viewpoints);
        } catch (error) {
            console.error('Error loading viewpoints:', error);
            this.showError('Failed to load viewpoints');
        }
    }

    renderViewPointsList(viewpoints) {
        const container = document.getElementById('viewpoints-list');
        
        if (viewpoints.length === 0) {
            container.innerHTML = '<div class="no-data">No viewpoints found. Add your first viewpoint!</div>';
            return;
        }

        container.innerHTML = viewpoints.map(vp => `
            <div class="viewpoint-list-item">
                <div class="viewpoint-main">
                    <div class="viewpoint-header">
                        <h3 class="viewpoint-title">${this.escapeHtml(vp.title)}</h3>
                        <div class="viewpoint-meta">
                            ${vp.type ? `<span class="badge badge-${vp.type}">${vp.type}</span>` : ''}
                            <span class="badge badge-${vp.visibility}">${vp.visibility}</span>
                        </div>
                    </div>
                    
                    <div class="viewpoint-content">
                        <p class="viewpoint-description">${this.escapeHtml(vp.description)}</p>
                        
                        <div class="viewpoint-details">
                            ${vp.latitude && vp.longitude ? `
                                <div class="detail-item">
                                    <span class="detail-label">Location:</span>
                                    <span class="detail-value">${vp.latitude}, ${vp.longitude}</span>
                                </div>
                            ` : ''}
                            
                            ${vp.content_link ? `
                                <div class="detail-item content-detail">
                                    <span class="detail-label">Content:</span>
                                    <div class="content-preview">
                                        ${vp.content_type === 'image' ? `
                                            <div class="image-preview-container">
                                                <img src="${vp.content_link}" 
                                                     alt="${this.escapeHtml(vp.title)}" 
                                                     class="content-thumbnail"
                                                     onclick="dashboardManager.showImageModal('${vp.content_link}', '${this.escapeHtml(vp.title)}')"
                                                     onerror="this.style.display='none'; this.nextElementSibling.style.display='inline-block';">
                                                <a href="${vp.content_link}" target="_blank" class="content-link fallback-link" style="display: none;">
                                                    🖼️ View Image
                                                </a>
                                            </div>
                                        ` : `
                                            <a href="${vp.content_link}" target="_blank" class="content-link">
                                                ${vp.content_type === 'video' ? '🎥' : '🔗'} 
                                                View ${vp.content_type || 'content'}
                                            </a>
                                        `}
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
                
                <div class="viewpoint-sidebar">
                    <div class="viewpoint-stats">
                        <div class="stat-item">
                            <span class="stat-number">${vp.comment_count || 0}</span>
                            <span class="stat-label">Comments</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-date">${new Date(vp.created_at).toLocaleDateString()}</span>
                            <span class="stat-label">Created</span>
                        </div>
                    </div>
                    
                    <div class="viewpoint-actions">
                        <button class="btn btn-sm btn-primary" onclick="dashboardManager.viewComments(${vp.id}, '${this.escapeHtml(vp.title)}')">
                            Comments
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="dashboardManager.editViewPoint(${vp.id})">
                            Edit
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="dashboardManager.deleteViewPoint(${vp.id})">
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    showViewPointForm(viewpoint = null) {
        const form = document.getElementById('viewpoint-form');
        const formTitle = document.getElementById('form-title');
        const formElement = document.getElementById('viewpoint-form-element');
        
        if (viewpoint) {
            formTitle.textContent = 'Edit ViewPoint';
            this.populateForm(viewpoint);
        } else {
            formTitle.textContent = 'Add New ViewPoint';
            formElement.reset();
            document.getElementById('viewpoint-id').value = '';
        }
        
        form.style.display = 'block';
        document.getElementById('title').focus();
    }

    hideViewPointForm() {
        document.getElementById('viewpoint-form').style.display = 'none';
    }

    populateForm(viewpoint) {
        Object.keys(viewpoint).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.value = viewpoint[key] || '';
            }
        });
        document.getElementById('viewpoint-id').value = viewpoint.id;
    }

    async saveViewPoint() {
        const form = document.getElementById('viewpoint-form-element');
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Convert empty strings to null for numeric fields
        ['latitude', 'longitude'].forEach(field => {
            if (data[field] === '') data[field] = null;
        });

        try {
            const isEdit = data.id && data.id !== '';
            const url = isEdit ? `/api/viewpoints/${data.id}` : '/api/viewpoints';
            const method = isEdit ? 'PUT' : 'POST';
            
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(data)
            });

            if (response.ok) {
                this.hideViewPointForm();
                await this.loadViewPoints();
                this.showSuccess(isEdit ? 'ViewPoint updated successfully!' : 'ViewPoint created successfully!');
            } else {
                const error = await response.json();
                this.showError(error.error || 'Failed to save viewpoint');
            }
        } catch (error) {
            console.error('Error saving viewpoint:', error);
            this.showError('Failed to save viewpoint');
        }
    }

    async editViewPoint(id) {
        try {
            const response = await fetch(`/api/viewpoints/${id}`, {
                credentials: 'include'
            });
            const viewpoint = await response.json();
            this.showViewPointForm(viewpoint);
        } catch (error) {
            console.error('Error loading viewpoint:', error);
            this.showError('Failed to load viewpoint');
        }
    }

    async deleteViewPoint(id) {
        if (!confirm('Are you sure you want to delete this viewpoint? This will also delete all associated comments.')) {
            return;
        }

        try {
            const response = await fetch(`/api/viewpoints/${id}`, {
                method: 'DELETE',
                credentials: 'include'
            });
            
            if (response.ok) {
                await this.loadViewPoints();
                this.showSuccess('ViewPoint deleted successfully!');
            } else {
                const error = await response.json();
                this.showError(error.error || 'Failed to delete viewpoint');
            }
        } catch (error) {
            console.error('Error deleting viewpoint:', error);
            this.showError('Failed to delete viewpoint');
        }
    }

    async viewComments(viewPointId, viewPointTitle) {
        this.currentViewPointId = viewPointId;
        document.getElementById('modal-title').textContent = `Comments - ${viewPointTitle}`;
        document.getElementById('comment-viewpoint-id').value = viewPointId;
        document.getElementById('comments-modal').style.display = 'block';
        
        await this.loadComments(viewPointId);
    }

    async loadComments(viewPointId) {
        try {
            const response = await fetch(`/api/viewpoints/${viewPointId}/comments`, {
                credentials: 'include'
            });
            const comments = await response.json();
            this.renderComments(comments);
        } catch (error) {
            console.error('Error loading comments:', error);
            this.showError('Failed to load comments');
        }
    }

    renderComments(comments) {
        const container = document.getElementById('comments-list');
        
        if (comments.length === 0) {
            container.innerHTML = '<div class="no-comments">No comments yet. Be the first to comment!</div>';
            return;
        }

        container.innerHTML = comments.map(comment => `
            <div class="comment">
                <div class="comment-header">
                    <span class="comment-author">${this.escapeHtml(comment.username)}</span>
                    <span class="comment-date">${new Date(comment.created_at).toLocaleDateString()}</span>
                    <button class="btn btn-sm btn-danger comment-delete" onclick="dashboardManager.deleteComment(${comment.id})">
                        Delete
                    </button>
                </div>
                <div class="comment-content">
                    ${this.escapeHtml(comment.content)}
                </div>
            </div>
        `).join('');
    }

    async addComment() {
        const form = document.getElementById('comment-form');
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        try {
            const response = await fetch(`/api/viewpoints/${this.currentViewPointId}/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(data)
            });

            if (response.ok) {
                form.reset();
                await this.loadComments(this.currentViewPointId);
                await this.loadViewPoints(); // Refresh to update comment counts
                this.showSuccess('Comment added successfully!');
            } else {
                const error = await response.json();
                this.showError(error.error || 'Failed to add comment');
            }
        } catch (error) {
            console.error('Error adding comment:', error);
            this.showError('Failed to add comment');
        }
    }

    async deleteComment(id) {
        if (!confirm('Are you sure you want to delete this comment?')) {
            return;
        }

        try {
            const response = await fetch(`/api/comments/${id}`, {
                method: 'DELETE',
                credentials: 'include'
            });
            
            if (response.ok) {
                await this.loadComments(this.currentViewPointId);
                await this.loadViewPoints(); // Refresh to update comment counts
                this.showSuccess('Comment deleted successfully!');
            } else {
                const error = await response.json();
                this.showError(error.error || 'Failed to delete comment');
            }
        } catch (error) {
            console.error('Error deleting comment:', error);
            this.showError('Failed to delete comment');
        }
    }

    closeCommentsModal() {
        document.getElementById('comments-modal').style.display = 'none';
        document.getElementById('comment-form').reset();
        this.currentViewPointId = null;
    }

    showImageModal(imageUrl, title) {
        const modal = document.getElementById('image-modal');
        const modalImage = document.getElementById('modal-image');
        const modalTitle = document.getElementById('image-modal-title');
        const externalLink = document.getElementById('image-external-link');
        
        modalTitle.textContent = `${title} - Image Preview`;
        modalImage.src = imageUrl;
        modalImage.alt = title;
        externalLink.href = imageUrl;
        
        modal.style.display = 'block';
        
        // Add click outside to close functionality
        modal.onclick = (e) => {
            if (e.target === modal) {
                this.closeImageModal();
            }
        };
    }

    closeImageModal() {
        const modal = document.getElementById('image-modal');
        modal.style.display = 'none';
        modal.onclick = null;
    }

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showNotification(message, type) {
        // Remove existing notifications
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => notification.remove(), 5000);
    }
}

// Initialize the dashboard
const dashboardManager = new DashboardManager();