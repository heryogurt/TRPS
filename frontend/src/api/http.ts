import axios from 'axios'

export const http = axios.create({
    baseURL: '/api',
})

export function setAuth(token?: string) {
    if (token) http.defaults.headers.common.Authorization = `Bearer ${token}`
    else delete http.defaults.headers.common.Authorization
}
