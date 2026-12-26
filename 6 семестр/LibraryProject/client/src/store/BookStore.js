import { makeAutoObservable } from "mobx";
export default class BookStore {
    constructor() {
        this._books =[];
        this._genres = [];
        this._tags = [];
        this._authors =[];
        this._selectedGenre = {};
        this._selectedTag = {};
        this._selectedAuthor = {};
        this._page = 1;
        this._totalCount = 0;
        this._limit = 9;
        makeAutoObservable(this);
    }
    setBooks(books) { this._books = books; }
    setGenres(genres) { this._genres = genres; }
    setTags(tags) { this._tags = tags; }
    setAuthors(authors) { this._authors = authors; }
    setPage(page) { this._page = page; }
    setTotalCount(count) { this._totalCount = count; }
    setSelectedGenre(genre) { this._selectedGenre = genre; }
    setSelectedAuthor(author) { this._selectedAuthor = author; }
    setSelectedTag(tag) { this._selectedTag = tag; }
    
    get books() { return this._books; }
    get genres() { return this._genres; }
    get tags() { return this._tags; }
    get authors() { return this._authors; }
    get selectedGenre() { return this._selectedGenre; }
    get selectedAuthor() { return this._selectedAuthor; }
    get selectedTag() { return this._selectedTag; }
    get page() { return this._page; }
    get totalCount() { return this._totalCount; }
    get limit() { return this._limit; }
}
