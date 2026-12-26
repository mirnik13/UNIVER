import { $authHost, $host } from "./index";
export const createFeedback = async (bookId, text, rating) => {
    const {data} = await $authHost.post('feedback', { bookId, text, rating });
    return data;
}
export const fetchFeedback = async (bookId) => {
    const {data} = await $host.get('feedback/book/' + bookId);
    return data;
}

export const fetchAllFeedbackAdmin = async () => {
    const { data } = await $authHost.get('feedback/admin/all');
    return data;
};

export const deleteFeedback = async (id) => {
    const { data } = await $authHost.delete('feedback/' + id);
    return data;
};
