import api from './api';

const libraryBookService = {
  // getAll(params): Retrieves paginated catalog entries with optional search/category filters.
  getAll(params) {
    return api.get('/books', { params }).then((res) => res.data);
  },

  // getById(id): Fetches individual volume specifications.
  getById(id) {
    return api.get(`/books/${id}`).then((res) => res.data);
  },

  // create(bookData): Persists new volume record to the repository.
  create(bookData) {
    return api.post('/books', bookData).then((res) => res.data);
  },

  // update(id, bookData): Modifies existing catalog metadata or capacity.
  update(id, bookData) {
    return api.put(`/books/${id}`, bookData).then((res) => res.data);
  },

  // delete(id): Permanently removes volume from the master catalog.
  delete(id) {
    return api.delete(`/books/${id}`).then((res) => res.data);
  },
};

export default libraryBookService;
