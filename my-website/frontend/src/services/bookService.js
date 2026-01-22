import api from '../api/client';

export const bookService = {
    getAllBooks: async () => {
        const response = await api.get('/books/');
        return response.data;
    },
    getBook: async (id) => {
        const response = await api.get(`/books/${id}`);
        return response.data;
    },
    createBook: async (data) => {
        const response = await api.post('/books/', data);
        return response.data;
    },
    updateBook: async (id, data) => {
        const response = await api.patch(`/books/${id}`, data);
        return response.data;
    },
    deleteBook: async (id) => {
        await api.delete(`/books/${id}`);
    }
};
