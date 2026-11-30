import './styles.css';
import { renderApp } from './renderLanding.js';
import { initInteractions } from './interactions.js';

const app = document.getElementById('app');
if (app) {
  app.innerHTML = renderApp();
  initInteractions();
}
