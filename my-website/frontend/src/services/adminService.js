import api from '../api/client';

export const adminService = {
    // Approvals
    getPendingApprovals: async () => {
        const response = await api.get('/admin/approvals/pending');
        return response.data;
    },

    decideApproval: async (approvalId, status, reason = null) => {
        const payload = { approval_status: status };
        if (reason) payload.rejection_reason = reason;

        const response = await api.patch(`/admin/approvals/${approvalId}/decide`, payload);
        return response.data;
    },

    decideApprovalByUser: async (userId, status, reason = null) => {
        const payload = { approval_status: status };
        if (reason) payload.rejection_reason = reason;

        const response = await api.patch(`/admin/approvals/user/${userId}/decide`, payload);
        return response.data;
    },

    // User Management
    getAllUsers: async (skip = 0, limit = 20) => {
        const response = await api.get(`/users/?skip=${skip}&limit=${limit}`);
        return response.data;
    },

    updateUserStatus: async (userId, action) => {
        // action: 'activate' | 'deactivate'
        const response = await api.patch(`/users/${userId}/${action}`);
        return response.data;
    },

    deleteUser: async (userId) => {
        await api.delete(`/users/${userId}`);
    },

    // Stats
    getUserStats: async (userId) => {
        const response = await api.get(`/stats/devotee/${userId}`);
        return response.data;
    },

    // Books
    getBooks: async () => {
        const response = await api.get('/books/');
        return response.data;
    },
    createBook: async (data) => {
        const response = await api.post('/books/', data);
        return response.data;
    },
    deleteBook: async (id) => {
        await api.delete(`/books/${id}`);
    },
    updateBook: async (id, data) => {
        const response = await api.patch(`/books/${id}`, data);
        return response.data;
    },

    // Courses
    getCourses: async () => {
        const response = await api.get('/courses/');
        return response.data;
    },
    createCourse: async (data) => {
        const response = await api.post('/courses/', data);
        return response.data;
    },
    deleteCourse: async (id) => {
        await api.delete(`/courses/${id}`);
    },
    updateCourse: async (id, data) => {
        const response = await api.patch(`/courses/${id}`, data);
        return response.data;
    }
};
