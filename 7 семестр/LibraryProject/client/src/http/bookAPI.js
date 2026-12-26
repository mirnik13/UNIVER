import { $authHost, $host } from "./index";

export const createGenre = async (genre) => {
    const {data} = await $authHost.post('genres', genre);
    return data;
}
export const fetchGenres = async () => {
    const {data} = await $host.get('genres');
    return data;
}
export const createAuthor = async (author) => {
    const {data} = await $authHost.post('authors', author);
    return data;
}
export const fetchAuthors = async () => {
    const {data} = await $host.get('authors');
    return data;
}
export const createTag = async (tag) => {
    const {data} = await $authHost.post('tags', tag);
    return data;
}
export const fetchTags = async () => {
    const {data} = await $host.get('tags');
    return data;
}
export const createBook = async (book) => {
    const {data} = await $authHost.post('books', book);
    return data;
}
export const fetchBooks = async (page = 1, limit = 9) => {
    const {data} = await $host.get('books', { params: { page, limit } });
    return data;
}

/** Подборки для главной: топ по рейтингу, советы, новинки, популярные по отзывам. */
export const fetchHomeSections = async (limit = 8) => {
    const { data } = await $host.get('books/home/sections', { params: { limit } });
    return data;
};
export const fetchOneBook = async (id) => {
    const {data} = await $host.get(`books/${id}`);
    return data;
}

/** @param {number} id @param {'epub' | 'fb2' | 'pdf'} [format] */
export const downloadBookFile = async (id, format = undefined) => {
    const { data } = await $authHost.get(`books/${id}/download`, { params: { format }, responseType: 'blob', timeout: 60000 });
    return data;
};
export const deleteBook = async (id) => {
    const {data} = await $authHost.delete(`books/${id}`);
    return data;
}

export const updateBook = async (id, formData) => {
    const { data } = await $authHost.put(`books/${id}`, formData);
    return data;
};

export const updateGenre = async (id, body) => {
    const { data } = await $authHost.put(`genres/${id}`, body);
    return data;
};
export const deleteGenre = async (id) => {
    const { data } = await $authHost.delete(`genres/${id}`);
    return data;
};
export const updateAuthor = async (id, body) => {
    const { data } = await $authHost.put(`authors/${id}`, body);
    return data;
};
export const deleteAuthor = async (id) => {
    const { data } = await $authHost.delete(`authors/${id}`);
    return data;
};
export const updateTag = async (id, body) => {
    const { data } = await $authHost.put(`tags/${id}`, body);
    return data;
};
export const deleteTag = async (id) => {
    const { data } = await $authHost.delete(`tags/${id}`);
    return data;
};

/** Получаем все страницы: поиск и фильтры не ограничены первыми 1000 книг. */
export const fetchAllBooks = async () => {
    const all = [];
    for (let page = 1; ; page++) {
        const rows = await fetchBooks(page, 500);
        all.push(...rows);
        if (rows.length < 500) return all;
    }
};
