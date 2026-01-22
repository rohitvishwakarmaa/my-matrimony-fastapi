import api from '../api/client';

export const centerService = {
    getAllCenters: async () => {
        const response = await api.get('/centers/');
        return response.data;
    },
    getCenter: async (id) => {
        const response = await api.get(`/centers/${id}`);
        return response.data;
    },
    createCenter: async (data) => {
        const response = await api.post('/centers/', data);
        return response.data;
    },
    updateCenter: async (id, data) => {
        const response = await api.patch(`/centers/${id}`, data);
        return response.data;
    },
    deleteCenter: async (id) => {
        await api.delete(`/centers/${id}`);
    }
};
