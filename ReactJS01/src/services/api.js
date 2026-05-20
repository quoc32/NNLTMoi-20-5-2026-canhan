import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor to add Token to Header
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor to handle common errors (like 401)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Handle unauthorized (e.g., redirect to login)
            localStorage.removeItem('token');
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export const getCart = () => api.get('/cart');
export const addCartItem = (payload) => api.post('/cart/items', payload);
export const updateCartItem = (itemId, payload) => api.patch(`/cart/items/${itemId}`, payload);
export const removeCartItem = (itemId) => api.delete(`/cart/items/${itemId}`);
export const clearCart = () => api.delete('/cart');

export const checkoutCart = (payload) => api.post('/orders/checkout', payload);
export const getOrders = () => api.get('/orders');
export const getOrderDetail = (orderId) => api.get(`/orders/${orderId}`);
export const cancelOrder = (orderId, payload = {}) => api.patch(`/orders/${orderId}/cancel`, payload);
export const updateOrderStatus = (orderId, payload) => api.patch(`/orders/${orderId}/status`, payload);

export default api;
