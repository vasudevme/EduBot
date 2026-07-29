import axios from 'axios';

const API_BASE = '/api';

const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 60000 // 60s timeout for LLM responses
});

export const sendChatMessage = async (payload, signal) => {
  try {
    const response = await apiClient.post('/chat', payload, { signal });
    return response.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      throw new Error('Request cancelled by user');
    }
    const message = error.response?.data?.detail || error.message || 'Failed to connect to EduAI backend.';
    throw new Error(message);
  }
};

export const fetchModels = async () => {
  try {
    const response = await apiClient.get('/chat/models');
    return response.data;
  } catch (error) {
    console.warn('Could not fetch online models, using defaults.', error);
    return {
      models: [
        { id: 'qwen/qwen3-8b:free', name: 'Qwen 3 8B (Free)', description: 'Default educational model', is_free: true },
        { id: 'inclusionai/ling-3.0-flash:free', name: 'Ling 3.0 Flash (Free)', description: 'Ultra fast free model', is_free: true },
        { id: 'qwen/qwen3-8b', name: 'Qwen 3 8B Standard', description: 'High precision standard model', is_free: false }
      ],
      default_model: 'qwen/qwen3-8b:free'
    };
  }
};

export const checkBackendHealth = async () => {
  try {
    const response = await apiClient.get('/health');
    return response.data;
  } catch (error) {
    return { status: 'offline', error: error.message };
  }
};
