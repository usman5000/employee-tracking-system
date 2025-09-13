class API {
    constructor() {
        this.baseURL = '/api';
        this.token = localStorage.getItem('token');
    }
    
    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('token', token);
        } else {
            localStorage.removeItem('token');
        }
    }
    
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };
        
        if (this.token) {
            config.headers.Authorization = `Bearer ${this.token}`;
        }
        
        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }
        
        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Request failed');
            }
            
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
    
    // Auth endpoints
    async login(credentials) {
        return this.request('/auth/login', {
            method: 'POST',
            body: credentials
        });
    }
    
    async register(userData) {
        return this.request('/auth/register', {
            method: 'POST',
            body: userData
        });
    }
    
    // Attendance endpoints
    async clockIn() {
        return this.request('/attendance/clock-in', {
            method: 'POST'
        });
    }
    
    async clockOut() {
        return this.request('/attendance/clock-out', {
            method: 'POST'
        });
    }
    
    async getAttendance(filters = {}) {
        const params = new URLSearchParams(filters);
        return this.request(`/attendance?${params}`);
    }
    
    // User endpoints
    async getUsers() {
        return this.request('/users');
    }
    
    async updateStatus(status) {
        return this.request('/users/status', {
            method: 'PUT',
            body: { status }
        });
    }
    
    // Activity endpoints
    async getActivities(filters = {}) {
        const params = new URLSearchParams(filters);
        return this.request(`/activity?${params}`);
    }
}

const api = new API();