// // import React from 'react'
// // import ReactDOM from 'react-dom/client'
// // import { Provider } from 'react-redux'
// // import { BrowserRouter } from 'react-router-dom'
// // import { store } from './store/index.js'
// // import ErrorHandler from './components/ErrorHandler.jsx'
// // import App from './App.js'
// // import './index.css'

// // ReactDOM.createRoot(document.getElementById('root')).render(
// //   <React.StrictMode>
// //     <ErrorHandler>
// //       <Provider store={store}>
// //         <BrowserRouter>
// //           <App />
// //         </BrowserRouter>
// //       </Provider>
// //     </ErrorHandler>
// //   </React.StrictMode>,
// // )


// // import React from 'react';
// // import ReactDOM from 'react-dom/client';
// // import { Provider } from 'react-redux';
// // import { BrowserRouter } from 'react-router-dom';
// // import { store } from './store';
// // import ErrorHandler from './components/ErrorHandler.jsx';
// // import App from './App.jsx';
// // import './index.css';

// // const root = ReactDOM.createRoot(document.getElementById('root'));
// // root.render(
// //   <React.StrictMode>
// //     <ErrorHandler>
// //       <Provider store={store}>
// //         <BrowserRouter>
// //           <App />
// //         </BrowserRouter>
// //       </Provider>
// //     </ErrorHandler>
// //   </React.StrictMode>
// // );



// import React from 'react';
// import ReactDOM from 'react-dom/client';
// // import { Provider } from 'react-redux';
// // import { BrowserRouter } from 'react-router-dom';
// // import { store } from './store';
// // import ErrorHandler from './components/ErrorHandler.jsx';
// import App from './App.jsx';
// import './index.css';

// const root = ReactDOM.createRoot(document.getElementById('root'));
// root.render(
//   <React.StrictMode>
//     <App/>
//   </React.StrictMode>
// );


// import React from 'react';
// import ReactDOM from 'react-dom/client';
// import { Provider } from 'react-redux';

// import { store } from './store';

// import App from './App.jsx';
// import './index.css';

// const root = ReactDOM.createRoot(document.getElementById('root'));
// root.render(
//   <React.StrictMode>
    
//       <Provider store={store}>
        
//           <App />
       
//       </Provider>
    
//   </React.StrictMode>
// );

import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';

import { store } from './store';
import App from './App.jsx';
import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);