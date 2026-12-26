import { $authHost } from "./index";
export const toggleBookmark = async (bookId, status) => {
    const {data} = await $authHost.post('bookmarks', { bookId, status });
    return data;
}
export const fetchBookmarks = async () => {
    const {data} = await $authHost.get('bookmarks');
    return data;
}

/** Закладка по одной книге (MARKS для возобновления чтения). data может быть null. */
export const fetchBookmarkForBook = async (bookId) => {
    const { data } = await $authHost.get(`bookmarks/book/${bookId}`);
    return data;
};

/** Сохранить позицию: marks — JSON { t:'epub', cfi } | { t:'fb2'|'pdf', page } (page с 0). */
export const saveBookmarkProgress = async (bookId, marks) => {
    const { data } = await $authHost.patch('bookmarks/progress', { bookId, marks });
    return data;
};
