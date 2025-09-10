import axios from 'axios';

const API_URL = '/api'; // Using proxy

/**
 * Fetches logs from the API with optional query parameters.
 *
 * @param {object} params - The query parameters for filtering and pagination.
 * @returns {Promise<object>} A promise that resolves to the API response.
 */
export const getLogs = (params) => {
    return axios.get(`${API_URL}/logs`, { params });
};

/**
 * Fetches log statistics from the API.
 *
 * @param {string} time_range - The time range for which to retrieve statistics (e.g., '1h', '24h', '7d').
 * @returns {Promise<object>} A promise that resolves to the API response.
 */
export const getStats = (time_range) => {
    return axios.get(`${API_URL}/logs/stats`, {
        params: { time_range }
    });
};
