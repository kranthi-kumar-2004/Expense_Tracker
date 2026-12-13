import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        secretKey: import.meta.env.VITE_SECRET_KEY
    }
});

export default api;