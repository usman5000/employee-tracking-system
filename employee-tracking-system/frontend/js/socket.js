class SocketManager {
    constructor() {
        this.socket = null;
        this.isConnected = false;
    }
    
    connect() {
        this.socket = io();
        
        this.socket.on('connect', () => {
            this.isConnected = true;
            console.log('Connected to server');
        });
        
        this.socket.on('disconnect', () => {
            this.isConnected = false;
            console.log('Disconnected from server');
        });
        
        this.socket.on('employee-status-change', (data) => {
            this.handleStatusChange(data);
        });
    }
    
    handleStatusChange(data) {
        // Update UI based on status change
        if (window.currentUser && window.currentUser.role === 'admin') {
            // Update admin dashboard
            updateEmployeeStatus(data.userId, data.status);
        }
    }
    
    emitStatusUpdate(data) {
        if (this.socket && this.isConnected) {
            this.socket.emit('status-update', data);
        }
    }
    
    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.isConnected = false;
        }
    }
}

const socketManager = new SocketManager();