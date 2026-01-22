import api from '../api/client';

export const courseService = {
    getAllCourses: async () => {
        const response = await api.get('/courses/');
        return response.data;
    },
    getCourse: async (id) => {
        const response = await api.get(`/courses/${id}`);
        return response.data;
    },
    getCourseContent: async (id) => {
        const response = await api.get(`/courses/${id}/content`);
        return response.data;
    },
    createCourse: async (data) => {
        const response = await api.post('/courses/', data);
        return response.data;
    },
    updateCourse: async (id, data) => {
        const response = await api.patch(`/courses/${id}`, data);
        return response.data;
    },
    deleteCourse: async (id) => {
        await api.delete(`/courses/${id}`);
    }
};
