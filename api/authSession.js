const publicEndpoints = new Set(['/login', '/register']);

export function installAuthInterceptors(api, storage, onExpired) {
    const request = api.interceptors.request.use(config => {
        const path = new URL(config.url, 'http://localhost').pathname;
        const token = storage.getItem('token');
        if (token && !publicEndpoints.has(path)) {
            config.headers.set('Authorization', `Bearer ${token}`);
        }
        return config;
    });
    const response = api.interceptors.response.use(response => response, error => {
        const authorization = error.config?.headers?.get?.('Authorization');
        const token = storage.getItem('token');
        if (error.response?.status === 401 && token && authorization === `Bearer ${token}`) {
            onExpired();
        }
        return Promise.reject(error);
    });
    return () => {
        api.interceptors.request.eject(request);
        api.interceptors.response.eject(response);
    };
}
