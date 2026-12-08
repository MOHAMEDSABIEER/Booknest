import api from './api';

const bookIssueRecordService = {
  // issue(issueData): Orchestrates book check-out to a patron.
  issue(issueData) {
    return api.post('/circulation/issue', issueData).then((res) => res.data);
  },

  // returnBook(issueId): Processes turn-in and fine calculation.
  returnBook(issueId) {
    return api.post(`/circulation/return/${issueId}`).then((res) => res.data);
  },

  // getPatronHistory(accountId, params): Personal borrowing dashboard for a patron.
  getPatronHistory(accountId, params) {
    return api.get(`/circulation/history/${accountId}`, { params }).then((res) => res.data);
  },

  // getAll(params): Provides staff with global circulation monitoring.
  getAll(params) {
    return api.get('/circulation/all', { params }).then((res) => res.data);
  },
};

export default bookIssueRecordService;
