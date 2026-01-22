import api from '../api/client';

export const userService = {
    getUserProfile: async (userId) => {
        const response = await api.get(`/users/${userId}/profile`);
        return response.data;
    },
    searchProfiles: async (filters) => {
        const params = new URLSearchParams(filters).toString();
        const response = await api.get(`/search?${params}`);
        return response.data;
    },
    createProfile: async (userId, data) => {
        const response = await api.post(`/users/${userId}/profile`, data);
        return response.data;
    },
    updateProfile: async (userId, data) => {
        const response = await api.put(`/users/${userId}/profile`, data);
        return response.data;
    },
    uploadImage: async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        const response = await api.post("/upload", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    },
    // Interests
    sendInterest: async (data) => {
        const response = await api.post("/interests/", data);
        return response.data;
    },
    getSentInterests: async () => {
        const response = await api.get("/interests/sent");
        return response.data;
    },
    getReceivedInterests: async () => {
        const response = await api.get("/interests/received");
        return response.data;
    },
    respondToInterest: async (id, status) => {
        const response = await api.patch(`/interests/${id}/respond?status_update=${status}`);
        return response.data;
    },
    // Shortlist
    addToShortlist: async (data) => {
        const response = await api.post("/shortlist/", data);
        return response.data;
    },
    getShortlist: async () => {
        const response = await api.get("/shortlist/");
        return response.data;
    },
    removeFromShortlist: async (id) => {
        const response = await api.delete(`/shortlist/${id}`);
        return response.data;
    }
};
