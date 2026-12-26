import { $authHost, $host } from "./index";
import { jwtDecode } from "jwt-decode";

export const registration = async (email, password, userName) => {
    const { data } = await $host.post('users/registration', { email, password, userName, role: 'USER' });
    localStorage.setItem('token', data.token);
    return jwtDecode(data.token);
}

export const login = async (email, password) => {
    const { data } = await $host.post('users/login', { email, password });
    localStorage.setItem('token', data.token);
    return jwtDecode(data.token);
}

export const check = async () => {
    const { data } = await $authHost.get('users/auth');
    localStorage.setItem('token', data.token);
    return jwtDecode(data.token);
}

/** Обновление профиля: объект полей или FormData (userName, email, password, avatar). */
export const updateProfile = async (payload) => {
    const { data } = await $authHost.patch('users/profile', payload);
    localStorage.setItem('token', data.token);
    return jwtDecode(data.token);
};

export const fetchUsersAdmin = async () => {
    const { data } = await $authHost.get('users');
    return data;
};

export const deleteUserAdmin = async (id) => {
    const { data } = await $authHost.delete(`users/${id}`);
    return data;
};
