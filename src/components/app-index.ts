import { startApp } from '@open-cells/core';
import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { ElementController } from '@open-cells/element-controller';
import { routes } from '../router/routes.js';
import { styles } from './app-index.css.js';
import '../pages/home/home-page.js';

startApp({
  routes,
  mainNode: 'app-content',
  commonPages: ['home'],
});

@customElement('app-index')
export class AppIndex extends LitElement {
  elementController = new ElementController(this);

  static styles = styles;

  firstUpdated() {
    window.setTimeout(() => {
      if (!this.querySelector('[state="active"]')) {
        const fallbackHome = document.createElement('home-page');
        fallbackHome.setAttribute('state', 'active');
        fallbackHome.setAttribute('data-fallback-route', 'home');
        this.appendChild(fallbackHome);
      }
    }, 120);
  }

  render() {
    return html`
      <main role="main" tabindex="-1">
        <slot></slot>
      </main>
    `;
  }
}
