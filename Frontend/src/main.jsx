import React from 'react';
import ReactDOM from 'react-dom/client'; // Updated import
import { Provider } from 'react-redux';
import store from './features/store';
import App from './App';
import "./index.css";
import Modal from 'react-modal';
Modal.setAppElement('#root');

// Create a root container
const root = ReactDOM.createRoot(document.getElementById('root'));

// Render the App component inside the root
root.render(
  <Provider store={store}>
    <App />
  </Provider>
);
