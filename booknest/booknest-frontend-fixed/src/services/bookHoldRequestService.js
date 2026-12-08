import api from './api';

const bookHoldRequestService = {
  // hold(holdData): Places a patron in the reservation queue for a volume.
  hold(holdData) {
    return api.post('/reservations/hold', holdData).then((res) => res.data);
  },

  // fulfill(holdId): Marks a hold as fulfilled once the patron collects the volume (staff only).
  fulfill(holdId) {
    return api.put(`/reservations/${holdId}/fulfill`).then((res) => res.data);
  },

  // getPatronHolds(accountId, params): Lists active queue placements for an individual.
  getPatronHolds(accountId, params) {
    return api.get(`/reservations/patron/${accountId}`, { params }).then((res) => res.data);
  },

  // getAll(params): Lists all active global reservation requests.
  getAll(params) {
    return api.get('/reservations/all', { params }).then((res) => res.data);
  },

  // delete(holdId): Cancels/deletes a hold request.
  delete(holdId) {
    return api.delete(`/reservations/${holdId}`).then((res) => res.data);
  },
};

export default bookHoldRequestService;
