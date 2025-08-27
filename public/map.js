class MapManager {
    constructor() {
        this.map = null;
        this.markers = [];
        this.markerClusterGroup = null;
        this.currentUser = null;
        this.viewpoints = [];
        this.isSatelliteView = false;
        this.isClustersEnabled = true;
        this.init();
    }

    async init() {
        await this.checkAuthStatus();
        this.initializeMap();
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
        } catch (error) {
            console.error('Auth check failed:', error);
            window.location.href = '/login';
        }
    }

    initializeMap() {
        // Initialize map centered on US
        this.map = L.map('map').setView([39.8283, -98.5795], 4);

        // Add OpenStreetMap tiles
        this.streetLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap contributors'
        }).addTo(this.map);

        // Add satellite layer (using ESRI World Imagery)
        this.satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            maxZoom: 19,
            attribution: '© Esri, Maxar, Earthstar Geographics, and the GIS User Community'
        });

        // Initialize marker cluster group
        this.markerClusterGroup = L.markerClusterGroup({
            chunkedLoading: true,
            maxClusterRadius: 50,
            spiderfyOnMaxZoom: true,
            showCoverageOnHover: false
        });

        this.map.addLayer(this.markerClusterGroup);
    }

    setupEventListeners() {
        // Logout button
        document.getElementById('logout-btn').addEventListener('click', () => {
            this.logout();
        });

        // Map controls
        document.getElementById('fit-bounds-btn').addEventListener('click', () => {
            this.fitAllViewPoints();
        });

        document.getElementById('toggle-clusters-btn').addEventListener('click', () => {
            this.toggleClusters();
        });

        document.getElementById('satellite-view-btn').addEventListener('click', () => {
            this.toggleSatelliteView();
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (document.getElementById('image-modal').style.display === 'block') {
                    this.closeImageModal();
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

    async loadViewPoints() {
        try {
            const response = await fetch('/api/viewpoints', {
                credentials: 'include'
            });
            this.viewpoints = await response.json();
            this.renderViewPointsOnMap();
        } catch (error) {
            console.error('Error loading viewpoints:', error);
            this.showError('Failed to load viewpoints');
        }
    }

    renderViewPointsOnMap() {
        // Clear existing markers
        this.markerClusterGroup.clearLayers();
        this.markers = [];

        let validViewPoints = 0;
        let totalViewPoints = this.viewpoints.length;

        this.viewpoints.forEach(vp => {
            if (vp.latitude && vp.longitude) {
                const marker = this.createViewPointMarker(vp);
                this.markers.push(marker);
                this.markerClusterGroup.addLayer(marker);
                validViewPoints++;
            }
        });

        // Update stats to show both total and mapped viewpoints
        const countElement = document.getElementById('viewpoint-count');
        if (validViewPoints < totalViewPoints) {
            countElement.textContent = `${validViewPoints} of ${totalViewPoints} ViewPoints mapped`;
            countElement.title = `${totalViewPoints - validViewPoints} ViewPoints don't have location coordinates`;
        } else {
            countElement.textContent = `${validViewPoints} ViewPoint${validViewPoints !== 1 ? 's' : ''} mapped`;
        }

        // Fit map to show all markers if there are any
        if (this.markers.length > 0) {
            setTimeout(() => this.fitAllViewPoints(), 500);
        } else {
            this.showError('No ViewPoints have location coordinates to display on the map');
        }
    }

    createViewPointMarker(viewpoint) {
        const typeColors = {
            'scenic': '#27ae60',
            'urban': '#3498db', 
            'nature': '#2ecc71',
            'adventure': '#f39c12',
            'historic': '#9b59b6',
            'recreation': '#e74c3c'
        };

        const typeIcons = {
            'scenic': '🏞️',
            'urban': '🏙️',
            'nature': '🌲', 
            'adventure': '⚡',
            'historic': '🏛️',
            'recreation': '🎯'
        };

        const color = typeColors[viewpoint.type] || '#95a5a6';
        const icon = typeIcons[viewpoint.type] || '📍';

        // Create custom marker icon
        const customIcon = L.divIcon({
            className: 'custom-marker',
            html: `<div style="
                background: ${color};
                width: 30px;
                height: 30px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-size: 14px;
                font-weight: bold;
                border: 3px solid white;
                box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                cursor: pointer;
            ">${icon}</div>`,
            iconSize: [30, 30],
            iconAnchor: [15, 15]
        });

        const marker = L.marker([viewpoint.latitude, viewpoint.longitude], {
            icon: customIcon
        });

        // Create popup content
        const popupContent = this.createPopupContent(viewpoint);
        marker.bindPopup(popupContent, {
            maxWidth: 300,
            className: 'custom-popup'
        });

        // Add click event for marker
        marker.on('click', () => {
            this.onMarkerClick(viewpoint);
        });

        return marker;
    }

    createPopupContent(viewpoint) {
        const typeClass = `badge-${viewpoint.type || 'default'}`;
        
        return `
            <div class="popup-header">
                <div class="popup-title">${this.escapeHtml(viewpoint.title)}</div>
                ${viewpoint.type ? `<span class="popup-type ${typeClass}">${viewpoint.type}</span>` : ''}
            </div>
            
            ${viewpoint.description ? `
                <div class="popup-description">${this.escapeHtml(viewpoint.description)}</div>
            ` : ''}
            
            ${viewpoint.content_link && viewpoint.content_type === 'image' ? `
                <img src="${viewpoint.content_link}" 
                     alt="${this.escapeHtml(viewpoint.title)}"
                     class="popup-image"
                     onclick="mapManager.showImageModal('${viewpoint.content_link}', '${this.escapeHtml(viewpoint.title)}')"
                     onerror="this.style.display='none'">
            ` : ''}
            
            <div class="popup-actions">
                <button class="popup-btn primary" onclick="mapManager.viewComments(${viewpoint.id}, '${this.escapeHtml(viewpoint.title)}')">
                    💬 Comments (${viewpoint.comment_count || 0})
                </button>
                ${viewpoint.content_link && viewpoint.content_type !== 'image' ? `
                    <button class="popup-btn secondary" onclick="window.open('${viewpoint.content_link}', '_blank')">
                        🔗 View Content
                    </button>
                ` : ''}
            </div>
        `;
    }

    onMarkerClick(viewpoint) {
        // Center map on clicked marker with a slight zoom
        this.map.setView([viewpoint.latitude, viewpoint.longitude], Math.max(this.map.getZoom(), 12), {
            animate: true,
            duration: 0.5
        });
    }

    fitAllViewPoints() {
        if (this.markers.length === 0) return;

        const group = new L.featureGroup(this.markers);
        this.map.fitBounds(group.getBounds().pad(0.1), {
            maxZoom: 15,
            animate: true,
            duration: 1
        });
    }

    toggleClusters() {
        const btn = document.getElementById('toggle-clusters-btn');
        
        if (this.isClustersEnabled) {
            // Disable clustering
            this.map.removeLayer(this.markerClusterGroup);
            this.markers.forEach(marker => this.map.addLayer(marker));
            btn.classList.add('active');
            btn.textContent = '📍 Individual';
            this.isClustersEnabled = false;
        } else {
            // Enable clustering  
            this.markers.forEach(marker => this.map.removeLayer(marker));
            this.markerClusterGroup.clearLayers();
            this.markers.forEach(marker => this.markerClusterGroup.addLayer(marker));
            this.map.addLayer(this.markerClusterGroup);
            btn.classList.remove('active');
            btn.textContent = '📍 Clusters';
            this.isClustersEnabled = true;
        }
    }

    toggleSatelliteView() {
        const btn = document.getElementById('satellite-view-btn');
        
        if (this.isSatelliteView) {
            // Switch to street view
            this.map.removeLayer(this.satelliteLayer);
            this.map.addLayer(this.streetLayer);
            btn.classList.remove('active');
            btn.textContent = '🛰️ Satellite';
            this.isSatelliteView = false;
        } else {
            // Switch to satellite view
            this.map.removeLayer(this.streetLayer);
            this.map.addLayer(this.satelliteLayer);
            btn.classList.add('active');
            btn.textContent = '🗺️ Streets';
            this.isSatelliteView = true;
        }
    }

    updateStats() {
        const count = this.viewpoints.length;
        document.getElementById('viewpoint-count').textContent = 
            `${count} ViewPoint${count !== 1 ? 's' : ''}`;
    }

    viewComments(viewPointId, title) {
        // Redirect to dashboard with specific viewpoint
        window.location.href = `/dashboard#viewpoint-${viewPointId}`;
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

// Initialize the map
const mapManager = new MapManager();