import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import LibraryPage from './Pages/LibraryPage';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode><LibraryPage /></StrictMode>,
);
