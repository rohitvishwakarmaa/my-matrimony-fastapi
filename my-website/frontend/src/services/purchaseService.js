import api from '../api/client';

export const purchaseService = {
    createPurchase: async (data) => {
        // data: { item_type, item_id, amount_paid, transaction_id, notes, delivery_address }
        const response = await api.post('/purchases/', data);
        return response.data;
    },
    getPurchaseHistory: async () => {
        const response = await api.get('/purchases/history');
        return response.data;
    }
};
