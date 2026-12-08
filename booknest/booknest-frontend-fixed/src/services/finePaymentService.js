import api from './api';

const finePaymentService = {
  // pay(fineId): Settles outstanding financial penalty.
  pay(fineId) {
    return api.put(`/fines/${fineId}/pay`).then((res) => res.data);
  },

  // waive(fineId): Administrative override to clear liability.
  waive(fineId) {
    return api.put(`/fines/${fineId}/waive`).then((res) => res.data);
  },

  // getTotal(accountId): Returns aggregate unpaid balance for a patron.
  getTotal(accountId) {
    return api.get(`/fines/total/${accountId}`).then((res) => res.data);
  },

  // getPatronFines(accountId, params): Lists detailed penalty records for an individual.
  getPatronFines(accountId, params) {
    return api.get(`/fines/patron/${accountId}`, { params }).then((res) => res.data);
  },

  // getAll(params): Unified financial ledger for staff auditing.
  getAll(params) {
    return api.get('/fines/all', { params }).then((res) => res.data);
  },
};

export default finePaymentService;
