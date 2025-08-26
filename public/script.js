class ViewPointManager {
    constructor() {
        this.currentViewPointId = null;
        this.users = [];
        this.init();
    }

    async init() {
        await this.loadUsers();
        await this.loadViewPoints();
        this.setupEventListeners();
    }

    setupEventListeners() {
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

        // Modal close button
        document.querySelector('.close').addEventListener('click', () => {
            this.closeCommentsModal();
        });

        // Close modal when clicking outside
        document.getElementById('comments-modal').addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeCommentsModal();
            }
        });
    }

    async loadUsers() {
        try {
            const response = await fetch('/api/users');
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
            const response = await fetch('/api/viewpoints');
            const viewpoints = await response.json();
            this.renderViewPoints(viewpoints);
        } catch (error) {
            console.error('Error loading viewpoints:', error);
            this.showError('Failed to load viewpoints');
        }
    }

    renderViewPoints(viewpoints) {
        const container = document.getElementById('viewpoints-list');
        
        if (viewpoints.length === 0) {
            container.innerHTML = '<div class="no-data">No viewpoints found. Add your first viewpoint!</div>';
            return;
        }

        container.innerHTML = viewpoints.map(vp => `
            <div class="viewpoint-card">
                <div class="viewpoint-header">
                    <h3 class="viewpoint-title">${this.escapeHtml(vp.title)}</h3>
                    <div class="viewpoint-meta">
                        ${vp.type ? `<span class="badge badge-${vp.type}">${vp.type}</span>` : ''}
                        <span class="badge badge-${vp.visibility}">${vp.visibility}</span>
                    </div>
                </div>
                
                <div class="viewpoint-body">
                    <p class="viewpoint-description">${this.escapeHtml(vp.description)}</p>
                    
                    ${vp.latitude && vp.longitude ? `
                        <div class="viewpoint-location">
                            <span class="location-icon">📍</span>
                            ${vp.latitude}, ${vp.longitude}
                        </div>
                    ` : ''}
                    
                    ${vp.content_link ? `
                        <div class="viewpoint-content">
                            <a href="${vp.content_link}" target="_blank" class="content-link">
                                ${vp.content_type === 'image' ? '🖼️' : vp.content_type === 'video' ? '🎥' : '🔗'} 
                                View ${vp.content_type || 'content'}
                            </a>
                        </div>
                    ` : ''}
                </div>
                
                <div class="viewpoint-footer">
                    <div class="viewpoint-stats">
                        <span class="comment-count">${vp.comment_count || 0} comments</span>
                        <span class="created-date">${new Date(vp.created_at).toLocaleDateString()}</span>
                    </div>
                    
                    <div class="viewpoint-actions">
                        <button class="btn btn-sm btn-primary" onclick="viewPointManager.viewComments(${vp.id}, '${this.escapeHtml(vp.title)}')">
                            Comments
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="viewPointManager.editViewPoint(${vp.id})">
                            Edit
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="viewPointManager.deleteViewPoint(${vp.id})">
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
            const response = await fetch(`/api/viewpoints/${id}`);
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
            const response = await fetch(`/api/viewpoints/${id}`, { method: 'DELETE' });
            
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
            const response = await fetch(`/api/viewpoints/${viewPointId}/comments`);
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
                    <button class="btn btn-sm btn-danger comment-delete" onclick="viewPointManager.deleteComment(${comment.id})">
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
            const response = await fetch(`/api/comments/${id}`, { method: 'DELETE' });
            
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

// Initialize the application
const viewPointManager = new ViewPointManager();