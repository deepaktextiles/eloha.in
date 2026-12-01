import { Component } from '@theme/component';

/**
 * Handles copying the product share URL to clipboard and toggling the COPY/COPIED button state.
 *
 * @typedef {object} Refs
 * @property {HTMLInputElement} shareUrlInput - Readonly input containing the share URL.
 * @property {HTMLButtonElement} copyButton - Copy button element.
 * @property {HTMLElement} copyLabel - Label span inside the copy button.
 * @property {HTMLElement} [copyStatus] - Live region for screen-reader copy confirmation.
 *
 * @extends {Component<Refs>}
 */
class ProductShareCopy extends Component {
  requiredRefs = ['shareUrlInput', 'copyButton', 'copyLabel'];

  /** @type {number | undefined} */
  #resetTimer;

  /** @type {AbortController | undefined} */
  #dialogAbortController;

  connectedCallback() {
    super.connectedCallback();
    this.#attachDialogListener();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#clearResetTimer();
    this.#dialogAbortController?.abort();
  }

  /**
   * Selects the full URL when the input receives click or focus.
   */
  handleInputClick() {
    this.refs.shareUrlInput.select();
  }

  /**
   * Copies the share URL to clipboard and shows temporary COPIED state.
   */
  async handleCopyClick() {
    const { shareUrlInput, copyButton, copyLabel, copyStatus } = this.refs;
    const shareUrl = shareUrlInput.value;
    if (!shareUrl) return;

    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      shareUrlInput.focus();
      shareUrlInput.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
    }

    if (!copied) return;

    const copiedText = copyButton.dataset.copiedLabel || 'COPIED';
    copyButton.classList.add('is-copied');
    copyLabel.textContent = copiedText;

    if (copyStatus instanceof HTMLElement) {
      copyStatus.textContent = copiedText;
    }

    this.#clearResetTimer();
    this.#resetTimer = window.setTimeout(() => {
      this.#resetCopyState();
    }, 2500);
  }

  #attachDialogListener() {
    this.#dialogAbortController?.abort();
    const dialog = this.closest('dialog');
    if (!(dialog instanceof HTMLDialogElement)) return;

    this.#dialogAbortController = new AbortController();
    dialog.addEventListener('close', () => this.#resetCopyState(), {
      signal: this.#dialogAbortController.signal,
    });
  }

  #resetCopyState() {
    this.#clearResetTimer();
    const { copyButton, copyLabel, copyStatus } = this.refs;
    const defaultText = copyButton.dataset.defaultLabel || 'COPY';
    copyButton.classList.remove('is-copied');
    copyLabel.textContent = defaultText;

    if (copyStatus instanceof HTMLElement) {
      copyStatus.textContent = '';
    }
  }

  #clearResetTimer() {
    if (this.#resetTimer !== undefined) {
      window.clearTimeout(this.#resetTimer);
      this.#resetTimer = undefined;
    }
  }
}

if (!customElements.get('product-share-copy')) {
  customElements.define('product-share-copy', ProductShareCopy);
}
