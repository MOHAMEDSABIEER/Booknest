// src/mocks/axios.js

// Mock Axios implementation used by the automated tests.
// This file is mapped from package.json:
//
// "jest": {
//   "moduleNameMapper": {
//     "^axios$": "<rootDir>/src/mocks/axios.js"
//   }
// }

let nextBookId = 3;
let nextIssueId = 3;
let nextHoldId = 3;
let nextFineId = 2;

// --------------------------------------------------
// ACCOUNTS
// --------------------------------------------------

const accounts = [
  {
    accountId: 1,
    email: 'admin@booknest.com',
    password: 'Admin@123',
    fullName: 'Chief Librarian',
    role: 'CHIEF_LIBRARIAN'
  },
  {
    accountId: 2,
    email: 'staff@booknest.com',
    password: 'Staff@123',
    fullName: 'Library Staff',
    role: 'LIBRARIAN_STAFF'
  },
  {
    accountId: 3,
    email: 'patron@booknest.com',
    password: 'Patron@123',
    fullName: 'Demo Patron',
    role: 'LIBRARY_PATRON'
  }
];

// --------------------------------------------------
// BOOKS
// --------------------------------------------------

const books = [
  {
    id: 1,
    isbn: '978-0134685991',
    title: 'Effective Java (3rd Edition)',
    author: 'Joshua Bloch',
    category: 'Computer Science',
    totalCopies: 5,
    availableCopies: 4,
    shelfLocation: 'A1-12'
  },
  {
    id: 2,
    isbn: '978-0132350884',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    category: 'Computer Science',
    totalCopies: 3,
    availableCopies: 0,
    shelfLocation: 'A1-13'
  }
];

// --------------------------------------------------
// CIRCULATION
// --------------------------------------------------

const circulations = [
  {
    id: 1,
    bookId: 1,
    bookTitle: 'Effective Java (3rd Edition)',
    accountId: 2,
    accountEmail: 'staff@booknest.com',
    issueDate: '2026-05-14T09:00:00',
    dueDate: '2026-05-28T09:00:00',
    returnDate: null,
    status: 'ISSUED',
    fineAmount: null
  }
];

// --------------------------------------------------
// HOLDS
// --------------------------------------------------

const holds = [
  {
    id: 1,
    bookId: 2,
    bookTitle: 'Clean Code',
    accountId: 3,
    accountEmail: 'patron@booknest.com',
    requestDate: '2026-05-15T10:00:00',
    status: 'READY_FOR_PICKUP'
  }
];

// --------------------------------------------------
// FINES
// --------------------------------------------------

const fines = [
  {
    id: 1,
    issueRecordId: 1,
    bookTitle: 'Effective Java (3rd Edition)',
    accountId: 3,
    accountEmail: 'patron@booknest.com',
    amount: 4.5,
    paymentDate: null,
    paymentStatus: 'PENDING'
  }
];

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function paginate(items, page = 0, size = 8) {
  const p = Number(page) || 0;
  const s = Number(size) || 8;

  const start = p * s;

  const content = items.slice(start, start + s);

  return {
    content,
    totalElements: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / s)),
    number: p,
    size: s
  };
}

function toAuthResponse(account) {
  return {
    token: `mock-jwt-token-${account.accountId}`,
    accountId: account.accountId,
    email: account.email,
    fullName: account.fullName,
    role: account.role
  };
}

function ok(data, status = 200) {
  return Promise.resolve({
    data,
    status
  });
}

function fail(status, message) {
  const error = new Error(message);

  error.response = {
    status,
    data: {
      error: message
    }
  };

  return Promise.reject(error);
}

function findBook(id) {
  return books.find((book) => book.id === Number(id));
}

function stripBase(url) {
  return url.replace(/^https?:\/\/[^/]+\/api/, '');
}

// --------------------------------------------------
// ROUTER
// --------------------------------------------------

function route(method, url, body, params) {
  const path = url.split('?')[0];

  const key = `${method} ${path}`;

  // ==================================================
  // AUTH
  // ==================================================

  if (method === 'POST' && path === '/auth/login') {
    const account = accounts.find(
      (account) => account.email === body.email
    );

    if (!account || account.password !== body.password) {
      return fail(401, 'Invalid email or password.');
    }

    return ok(toAuthResponse(account));
  }

  if (method === 'POST' && path === '/auth/register') {
    if (accounts.some((account) => account.email === body.email)) {
      return fail(
        409,
        'An account already exists for this email address.'
      );
    }

    const account = {
      accountId: accounts.length + 1,
      email: body.email,
      password: body.password,
      fullName: body.fullName,
      role: body.role || 'LIBRARY_PATRON'
    };

    accounts.push(account);

    return ok(toAuthResponse(account), 201);
  }

  // ==================================================
  // BOOKS
  // ==================================================

  if (method === 'GET' && path === '/books') {
    let filtered = books;

    if (params && params.query) {
      const q = params.query.toLowerCase();

      filtered = filtered.filter(
        (book) =>
          book.title.toLowerCase().includes(q) ||
          book.author.toLowerCase().includes(q)
      );
    }

    if (params && params.category) {
      filtered = filtered.filter(
        (book) => book.category === params.category
      );
    }

    return ok(
      paginate(
        filtered,
        params && params.page,
        params && params.size
      )
    );
  }

  if (
    method === 'GET' &&
    /^\/books\/\d+$/.test(path)
  ) {
    const id = path.split('/').pop();

    const book = findBook(id);

    if (!book) {
      return fail(
        404,
        'Target resource identifier not found in the library.'
      );
    }

    return ok(book);
  }

  if (method === 'POST' && path === '/books') {
    if (books.some((book) => book.isbn === body.isbn)) {
      return fail(
        409,
        'A volume with this ISBN already exists in the catalog.'
      );
    }

    const book = {
      id: nextBookId++,
      isbn: body.isbn,
      title: body.title,
      author: body.author,
      category: body.category,
      totalCopies: Number(body.totalCopies) || 0,
      availableCopies: Number(body.totalCopies) || 0,
      shelfLocation: body.shelfLocation || ''
    };

    books.push(book);

    return ok(book, 201);
  }

  if (
    method === 'PUT' &&
    /^\/books\/\d+$/.test(path)
  ) {
    const id = path.split('/').pop();

    const book = findBook(id);

    if (!book) {
      return fail(
        404,
        'Target resource identifier not found in the library.'
      );
    }

    const delta =
      (Number(body.totalCopies) || 0) -
      book.totalCopies;

    Object.assign(book, {
      title: body.title,
      author: body.author,
      category: body.category,
      totalCopies: Number(body.totalCopies) || 0,
      availableCopies: Math.max(
        0,
        book.availableCopies + delta
      ),
      shelfLocation:
        body.shelfLocation ?? book.shelfLocation
    });

    return ok(book);
  }

  if (
    method === 'DELETE' &&
    /^\/books\/\d+$/.test(path)
  ) {
    const id = Number(path.split('/').pop());

    const index = books.findIndex(
      (book) => book.id === id
    );

    if (index === -1) {
      return fail(
        404,
        'Target resource identifier not found in the library.'
      );
    }

    books.splice(index, 1);

    return ok('LibraryBook deleted successfully.');
  }

  // ==================================================
  // CIRCULATION
  // ==================================================

  if (
    method === 'POST' &&
    path === '/circulation/issue'
  ) {
    const book = findBook(body.bookId);

    if (!book) {
      return fail(
        404,
        'Target resource identifier not found in the library.'
      );
    }

    if (book.availableCopies <= 0) {
      return fail(
        409,
        'No available copies remaining for this volume.'
      );
    }

    book.availableCopies -= 1;

    const account = accounts.find(
      (account) =>
        account.accountId === Number(body.accountId)
    );

    const record = {
      id: nextIssueId++,
      bookId: book.id,
      bookTitle: book.title,
      accountId: Number(body.accountId),
      accountEmail: account
        ? account.email
        : `account${body.accountId}@booknest.com`,
      issueDate: new Date().toISOString(),
      dueDate: new Date(
        Date.now() + 14 * 86400000
      ).toISOString(),
      returnDate: null,
      status: 'ISSUED',
      fineAmount: null
    };

    circulations.push(record);

    return ok(record, 201);
  }

  if (
    method === 'POST' &&
    /^\/circulation\/return\/\d+$/.test(path)
  ) {
    const id = Number(path.split('/').pop());

    const record = circulations.find(
      (record) => record.id === id
    );

    if (!record) {
      return fail(
        404,
        'Target resource identifier not found in the library.'
      );
    }

    record.status = 'RETURNED';

    record.returnDate = new Date().toISOString();

    const book = findBook(record.bookId);

    if (book) {
      book.availableCopies += 1;
    }

    return ok(record);
  }

  if (
    method === 'GET' &&
    /^\/circulation\/history\/\d+$/.test(path)
  ) {
    const accountId = Number(
      path.split('/').pop()
    );

    const filtered = circulations.filter(
      (record) => record.accountId === accountId
    );

    return ok(
      paginate(
        filtered,
        params && params.page,
        params && params.size
      )
    );
  }

  if (
    method === 'GET' &&
    path === '/circulation/all'
  ) {
    return ok(
      paginate(
        circulations,
        params && params.page,
        params && params.size
      )
    );
  }

  // ==================================================
  // RESERVATIONS / HOLDS
  // ==================================================

  if (
    method === 'POST' &&
    path === '/reservations/hold'
  ) {
    const book = findBook(body.bookId);

    if (!book) {
      return fail(
        404,
        'Target resource identifier not found in the library.'
      );
    }

    const account = accounts.find(
      (account) =>
        account.accountId === Number(body.accountId)
    );

    const hold = {
      id: nextHoldId++,
      bookId: book.id,
      bookTitle: book.title,
      accountId: Number(body.accountId),
      accountEmail: account
        ? account.email
        : `account${body.accountId}@booknest.com`,
      requestDate: new Date().toISOString(),
      status:
        book.availableCopies > 0
          ? 'READY_FOR_PICKUP'
          : 'PENDING'
    };

    holds.push(hold);

    return ok(hold, 201);
  }

  if (
    method === 'PUT' &&
    /^\/reservations\/\d+\/fulfill$/.test(path)
  ) {
    const id = Number(path.split('/')[2]);

    const hold = holds.find(
      (hold) => hold.id === id
    );

    if (!hold) {
      return fail(
        404,
        'Target resource identifier not found in the library.'
      );
    }

    hold.status = 'FULFILLED';

    return ok(hold);
  }

  if (
    method === 'GET' &&
    /^\/reservations\/patron\/\d+$/.test(path)
  ) {
    const accountId = Number(
      path.split('/').pop()
    );

    const filtered = holds.filter(
      (hold) => hold.accountId === accountId
    );

    return ok(
      paginate(
        filtered,
        params && params.page,
        params && params.size
      )
    );
  }

  if (
    method === 'GET' &&
    path === '/reservations/all'
  ) {
    return ok(
      paginate(
        holds,
        params && params.page,
        params && params.size
      )
    );
  }

  if (
    method === 'DELETE' &&
    /^\/reservations\/\d+$/.test(path)
  ) {
    const id = Number(path.split('/').pop());

    const index = holds.findIndex(
      (hold) => hold.id === id
    );

    if (index === -1) {
      return fail(
        404,
        'Target resource identifier not found in the library.'
      );
    }

    holds.splice(index, 1);

    return ok('BookHoldRequest deleted successfully.');
  }

  // ==================================================
  // FINES
  // ==================================================

  if (
    method === 'PUT' &&
    /^\/fines\/\d+\/pay$/.test(path)
  ) {
    const id = Number(path.split('/')[2]);

    const fine = fines.find(
      (fine) => fine.id === id
    );

    if (!fine) {
      return fail(
        404,
        'Target resource identifier not found in the library.'
      );
    }

    fine.paymentStatus = 'PAID';

    fine.paymentDate = new Date().toISOString();

    return ok(fine);
  }

  if (
    method === 'PUT' &&
    /^\/fines\/\d+\/waive$/.test(path)
  ) {
    const id = Number(path.split('/')[2]);

    const fine = fines.find(
      (fine) => fine.id === id
    );

    if (!fine) {
      return fail(
        404,
        'Target resource identifier not found in the library.'
      );
    }

    fine.paymentStatus = 'WAIVED';

    fine.paymentDate = new Date().toISOString();

    return ok(fine);
  }

  if (
    method === 'GET' &&
    /^\/fines\/total\/\d+$/.test(path)
  ) {
    const accountId = Number(
      path.split('/').pop()
    );

    const unpaidTotal = fines
      .filter(
        (fine) =>
          fine.accountId === accountId &&
          fine.paymentStatus === 'PENDING'
      )
      .reduce(
        (sum, fine) => sum + fine.amount,
        0
      );

    return ok({
      unpaidTotal
    });
  }

  if (
    method === 'GET' &&
    /^\/fines\/patron\/\d+$/.test(path)
  ) {
    const accountId = Number(
      path.split('/').pop()
    );

    const filtered = fines.filter(
      (fine) => fine.accountId === accountId
    );

    return ok(
      paginate(
        filtered,
        params && params.page,
        params && params.size
      )
    );
  }

  if (
    method === 'GET' &&
    path === '/fines/all'
  ) {
    return ok(
      paginate(
        fines,
        params && params.page,
        params && params.size
      )
    );
  }

  // ==================================================
  // UNKNOWN ENDPOINT
  // ==================================================

  return fail(
    404,
    `Mock axios: no handler registered for ${key}`
  );
}

// --------------------------------------------------
// AXIOS INSTANCE
// --------------------------------------------------

function makeInstance() {
  const instance = {
    interceptors: {
      request: {
        use: () => 0,
        eject: () => {}
      },
      response: {
        use: () => 0,
        eject: () => {}
      }
    },

    get(url, config) {
      return route(
        'GET',
        stripBase(url),
        undefined,
        config && config.params
      );
    },

    post(url, data, config) {
      return route(
        'POST',
        stripBase(url),
        data || {},
        config && config.params
      );
    },

    put(url, data, config) {
      return route(
        'PUT',
        stripBase(url),
        data || {},
        config && config.params
      );
    },

    delete(url, config) {
      return route(
        'DELETE',
        stripBase(url),
        undefined,
        config && config.params
      );
    }
  };

  return instance;
}

// --------------------------------------------------
// JEST MOCK FUNCTIONS
// --------------------------------------------------
//
// IMPORTANT:
// App.test.js calls:
//
// axios.post.mockResolvedValue()
// axios.get.mockResolvedValue()
// axios.put.mockResolvedValue()
// axios.delete.mockResolvedValue()
//
// Therefore these MUST be jest.fn() functions.

const axiosMock = {
  // IMPORTANT: services/api.js calls `axios.create({...})` to build its
  // shared instance, and then invokes `.get/.post/.put/.delete` on THAT
  // instance for every request. If `create()` returned a brand new,
  // independently-scoped object (as it previously did), any call the test
  // makes to `axios.post.mockResolvedValue(...)` (etc.) would silently be
  // ignored by the app, because the app would be calling a *different*
  // function reference than the one the test just reconfigured.
  //
  // Returning `axiosMock` itself from `create()` guarantees the instance
  // used throughout the app IS the same object the tests assert against,
  // so `axios.post`, `axios.get`, `axios.put`, and `axios.delete` mocks/spies
  // set up in the test file actually intercept every request the app makes.
  create: jest.fn(() => axiosMock),

  get: jest.fn((url, config) =>
    makeInstance().get(url, config)
  ),

  post: jest.fn((url, data, config) =>
    makeInstance().post(url, data, config)
  ),

  put: jest.fn((url, data, config) =>
    makeInstance().put(url, data, config)
  ),

  delete: jest.fn((url, config) =>
    makeInstance().delete(url, config)
  ),

  interceptors: {
    request: {
      use: jest.fn(() => 0),
      eject: jest.fn(() => {})
    },

    response: {
      use: jest.fn(() => 0),
      eject: jest.fn(() => {})
    }
  }
};

export default axiosMock;