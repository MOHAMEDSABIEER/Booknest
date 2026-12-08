// import React, { useEffect, useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { useNavigate } from 'react-router-dom';
// import { loginUser, registerUser, clearError } from '../store/slices/authSlice';

// const ROLE_OPTIONS = [
//   { value: 'LIBRARY_PATRON', label: 'LIBRARY_PATRON (Standard Access)' },
//   { value: 'LIBRARIAN_STAFF', label: 'LIBRARIAN_STAFF (Circulation Desk Access)' },
//   { value: 'CHIEF_LIBRARIAN', label: 'CHIEF_LIBRARIAN (Full Administrative Access)' },
// ];

// const initialFormState = {
//   fullName: '',
//   email: '',
//   password: '',
//   role: 'LIBRARY_PATRON',
// };

// // Purpose: Unified authentication terminal (Sign-In & Setup).
// export default function Login() {
//   const [mode, setMode] = useState('login'); // 'login' | 'register'
//   const [form, setForm] = useState(initialFormState);
//   const [fieldErrors, setFieldErrors] = useState({});

//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const { token, loading, error } = useSelector((s) => s.auth);

//   useEffect(() => {
//     if (token) {
//       navigate('/', { replace: true });
//     }
//   }, [token, navigate]);

//   useEffect(() => {
//     dispatch(clearError());
//     setFieldErrors({});
//   }, [mode, dispatch]);

//   const resetForm = () => {
//     setForm(initialFormState);
//     setFieldErrors({});
//   };

//   const handleChange = (field) => (e) => {
//     setForm((prev) => ({ ...prev, [field]: e.target.value }));
//   };

//   const validate = () => {
//     const errs = {};
//     if (mode === 'register' && !form.fullName.trim()) {
//       errs.fullName = 'Full name is mandatory';
//     }
//     if (!form.email.trim()) {
//       errs.email = 'Email is mandatory';
//     } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
//       errs.email = 'Email must be valid';
//     }
//     if (!form.password) {
//       errs.password = 'Password is mandatory';
//     }
//     setFieldErrors(errs);
//     return Object.keys(errs).length === 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!validate()) return;

//     if (mode === 'login') {
//       const result = await dispatch(loginUser({ email: form.email, password: form.password }));
//       if (loginUser.fulfilled.match(result)) {
//         resetForm();
//       }
//     } else {
//       const result = await dispatch(
//         registerUser({
//           fullName: form.fullName,
//           email: form.email,
//           password: form.password,
//           role: form.role,
//         })
//       );
//       if (registerUser.fulfilled.match(result)) {
//         resetForm();
//       }
//     }
//   };

//   return (
//     <div className="auth-shell">
//       <div className="auth-card" data-testid="login-page">
//         <h1>{mode === 'login' ? 'Library Portal Sign-In' : 'Library Account Setup'}</h1>

//         {error && (
//           <div className="alert-inline" role="alert" data-testid="auth-error">
//             {error}
//           </div>
//         )}

//         <form onSubmit={handleSubmit} noValidate>
//           {mode === 'register' && (
//             <div className="field">
//               <label htmlFor="fullName">Full Name *</label>
//               <input
//                 id="fullName"
//                 type="text"
//                 placeholder="Enter full registered name"
//                 value={form.fullName}
//                 onChange={handleChange('fullName')}
//                 required
//               />
//               {fieldErrors.fullName && <div className="field-error">{fieldErrors.fullName}</div>}
//             </div>
//           )}

//           <div className="field">
//             <label htmlFor="email">Email Address *</label>
//             <input
//               id="email"
//               type="email"
//               placeholder="patron@booknest.com"
//               value={form.email}
//               onChange={handleChange('email')}
//               required
//               data-testid="email-input"
//             />
//             {fieldErrors.email && <div className="field-error">{fieldErrors.email}</div>}
//           </div>

//           <div className="field">
//             <label htmlFor="password">Security Password *</label>
//             <input
//               id="password"
//               type="password"
//               placeholder="••••"
//               value={form.password}
//               onChange={handleChange('password')}
//               required
//               data-testid="password-input"
//             />
//             {fieldErrors.password && <div className="field-error">{fieldErrors.password}</div>}
//           </div>

//           {mode === 'register' && (
//             <div className="field">
//               <label htmlFor="role">Assigned Domain Access Role *</label>
//               <select id="role" value={form.role} onChange={handleChange('role')} data-testid="role-select">
//                 {ROLE_OPTIONS.map((opt) => (
//                   <option key={opt.value} value={opt.value}>
//                     {opt.label}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           )}

//           <button
//             type="submit"
//             className="btn btn-primary auth-submit"
//             disabled={loading}
//             data-testid={mode === 'login' ? 'login-submit' : 'register-submit'}
//           >
//             {loading ? 'Please wait…' : mode === 'login' ? 'Access Library Portal' : 'Register Account'}
//           </button>
//         </form>

//         <div className="auth-switch">
//           {mode === 'login' ? (
//             <span>
//               Need a library card?{' '}
//               <button type="button" className="btn-link" onClick={() => setMode('register')}>
//                 Setup account
//               </button>
//             </span>
//           ) : (
//             <span>
//               Already registered?{' '}
//               <button type="button" className="btn-link" onClick={() => setMode('login')}>
//                 Sign in here
//               </button>
//             </span>
//           )}
//         </div>

//         <div className="auth-demo-hint">
//           Demo accounts — Chief Librarian: admin@booknest.com / password123 · Staff:
//           staff@booknest.com / Staff@123 · Patron: patron@booknest.com / Patron@123
//         </div>
//       </div>
//     </div>
//   );
// }



import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import {
  loginUser,
  registerUser,
  clearError,
} from '../store/slices/authSlice';

const ROLE_OPTIONS = [
  {
    value: 'LIBRARY_PATRON',
    label: 'LIBRARY_PATRON (Standard Access)',
  },
  {
    value: 'LIBRARIAN_STAFF',
    label: 'LIBRARIAN_STAFF (Circulation Desk Access)',
  },
  {
    value: 'CHIEF_LIBRARIAN',
    label: 'CHIEF_LIBRARIAN (Full Administrative Access)',
  },
];

const initialFormState = {
  fullName: '',
  email: '',
  password: '',
  role: 'LIBRARY_PATRON',
};

export default function Login() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(initialFormState);
  const [fieldErrors, setFieldErrors] = useState({});

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    token,
    loading,
    error,
  } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) {
      navigate('/', { replace: true });
    }
  }, [token, navigate]);

  useEffect(() => {
    dispatch(clearError());
    setFieldErrors({});
  }, [mode, dispatch]);

  const resetForm = () => {
    setForm(initialFormState);
    setFieldErrors({});
  };

  const handleChange = (field) => (event) => {
    setForm((previous) => ({
      ...previous,
      [field]: event.target.value,
    }));
  };

  const validate = () => {
    const errors = {};

    if (mode === 'register' && !form.fullName.trim()) {
      errors.fullName = 'Full name is mandatory';
    }

    if (!form.email.trim()) {
      errors.email = 'Email is mandatory';
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      errors.email = 'Email must be valid';
    }

    if (!form.password) {
      errors.password = 'Password is mandatory';
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    if (mode === 'login') {
      const result = await dispatch(
        loginUser({
          email: form.email,
          password: form.password,
        })
      );

      if (loginUser.fulfilled.match(result)) {
        resetForm();
      }

      return;
    }

    const result = await dispatch(
      registerUser({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        role: form.role,
      })
    );

    if (registerUser.fulfilled.match(result)) {
      resetForm();
    }
  };

  return (
    <div className="auth-shell">
      <div
        className="auth-card"
        data-testid="login-page"
      >
        <h1>
          {mode === 'login'
            ? 'Library Portal Sign-In'
            : 'Library Account Setup'}
        </h1>

        {error && (
          <div
            className="alert-inline"
            role="alert"
            data-testid="auth-error"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>

          {mode === 'register' && (
            <div className="field">
              <label htmlFor="fullName">
                Full Name *
              </label>

              <input
                id="fullName"
                type="text"
                placeholder="Enter full registered name"
                value={form.fullName}
                onChange={handleChange('fullName')}
                required
              />

              {fieldErrors.fullName && (
                <div className="field-error">
                  {fieldErrors.fullName}
                </div>
              )}
            </div>
          )}

          <div className="field">
            <label htmlFor="email">
              Email Address *
            </label>

            <input
              id="email"
              type="email"
              placeholder="patron@booknest.com"
              value={form.email}
              onChange={handleChange('email')}
              required
              data-testid="email-input"
            />

            {fieldErrors.email && (
              <div className="field-error">
                {fieldErrors.email}
              </div>
            )}
          </div>

          <div className="field">
            <label htmlFor="password">
              Security Password *
            </label>

            <input
              id="password"
              type="password"
              placeholder="••••"
              value={form.password}
              onChange={handleChange('password')}
              required
              data-testid="password-input"
            />

            {fieldErrors.password && (
              <div className="field-error">
                {fieldErrors.password}
              </div>
            )}
          </div>

          {mode === 'register' && (
            <div className="field">
              <label htmlFor="role">
                Assigned Domain Access Role *
              </label>

              <select
                id="role"
                value={form.role}
                onChange={handleChange('role')}
                data-testid="role-select"
              >
                {ROLE_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary auth-submit"
            disabled={loading}
            data-testid={
              mode === 'login'
                ? 'login-submit'
                : 'register-submit'
            }
          >
            {loading
              ? 'Please wait…'
              : mode === 'login'
              ? 'Access Library Portal'
              : 'Register Account'}
          </button>
        </form>

        <div className="auth-switch">
          {mode === 'login' ? (
            <span>
              Need a library card?{' '}
              <button
                type="button"
                className="btn-link"
                onClick={() => setMode('register')}
              >
                Setup account
              </button>
            </span>
          ) : (
            <span>
              Already registered?{' '}
              <button
                type="button"
                className="btn-link"
                onClick={() => setMode('login')}
              >
                Sign in here
              </button>
            </span>
          )}
        </div>

        <div className="auth-demo-hint">
          Demo accounts — Chief Librarian:
          admin@booknest.com / password123 · Staff:
          staff@booknest.com / Staff@123 · Patron:
          patron@booknest.com / Patron@123
        </div>
      </div>
    </div>
  );
}