import { Component } from '@theme/component';

/**
 * Trust & Assurance PDP component.
 * Coordinates opening the modal pre-selected to a clicked badge item and switching tabs.
 *
 * @typedef {object} Refs
 * @property {HTMLElement[]} [tabs] - Modal tab buttons.
 * @property {HTMLElement[]} [panels] - Modal tab panels.
 *
 * @extends {Component<Refs>}
 */
class TrustAssurance extends Component {
  /**
   * Opens the Trust & Assurance dialog and activates the matching tab index.
   * @param {MouseEvent} event - Click event from a card column or Learn More trigger.
   */
  openTab = (event) => {
    const trigger = event.target instanceof Element ? event.target.closest('[data-tab-index]') : null;
    const index = trigger instanceof HTMLElement ? Number(trigger.dataset.tabIndex || 0) : 0;

    this.#activateTab(index);

    const dialogComponent = this.querySelector('dialog-component');
    if (dialogComponent && typeof dialogComponent.showDialog === 'function') {
      dialogComponent.showDialog();
    }
  };

  /**
   * Switches active tab when clicked inside the modal.
   * @param {MouseEvent} event - Click event from a tab button.
   */
  selectTab = (event) => {
    const tab = event.target instanceof Element ? event.target.closest('[data-tab-index]') : null;
    if (!(tab instanceof HTMLElement)) return;

    const index = Number(tab.dataset.tabIndex || 0);
    this.#activateTab(index);
  };

  /**
   * Supports Left/Right arrow keyboard navigation inside the tablist.
   * @param {KeyboardEvent} event - Keydown event on a tablist button.
   */
  handleTabKeyDown = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'Home' && event.key !== 'End') {
      return;
    }

    const tabs = Array.from(this.querySelectorAll('[role="tab"]')).filter((el) => el instanceof HTMLElement);
    if (tabs.length === 0) return;

    const currentIndex = tabs.indexOf(/** @type {HTMLElement} */ (document.activeElement));
    if (currentIndex === -1) return;

    event.preventDefault();
    let nextIndex = currentIndex;

    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % tabs.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    }

    const targetTab = tabs[nextIndex];
    if (targetTab instanceof HTMLElement) {
      this.#activateTab(nextIndex);
      targetTab.focus();
    }
  };

  /**
   * Activates a tab and displays its matching content panel.
   * @param {number} index - Zero-based tab index.
   */
  #activateTab(index) {
    const tabs = this.querySelectorAll('[role="tab"]');
    const panels = this.querySelectorAll('[role="tabpanel"]');

    tabs.forEach((tab, idx) => {
      const isSelected = idx === index;
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      tab.classList.toggle('is-active', isSelected);
    });

    panels.forEach((panel, idx) => {
      const isSelected = idx === index;
      panel.toggleAttribute('hidden', !isSelected);
      panel.classList.toggle('is-active', isSelected);
    });
  }
}

if (!customElements.get('trust-assurance')) {
  customElements.define('trust-assurance', TrustAssurance);
}
