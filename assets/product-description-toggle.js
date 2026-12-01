import { Component } from '@theme/component';

/**
 * Collapses long product descriptions to a configurable number of lines with a smooth
 * Show more / Show less height transition.
 *
 * @typedef {object} Refs
 * @property {HTMLElement} content - Scrollable/collapsible container wrapping the description.
 * @property {HTMLButtonElement} toggleButton - Button that expands and collapses the description.
 *
 * @extends {Component<Refs>}
 */
class ProductDescriptionToggle extends Component {
  requiredRefs = ['content', 'toggleButton'];

  /** @type {boolean} */
  #expanded = false;

  /** @type {Animation | undefined} */
  #animation;

  /** @type {ResizeObserver | undefined} */
  #resizeObserver;

  /** @type {number} */
  #animationDuration = 320;

  connectedCallback() {
    super.connectedCallback();
    this.#setupObserver();
    this.#syncLayout();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#animation?.cancel();
    this.#resizeObserver?.disconnect();
  }

  /**
   * Toggles between collapsed (clamped lines) and expanded states with height animation.
   * @param {Event} event - Click event from the toggle button.
   */
  toggle(event) {
    event.preventDefault();
    if (this.dataset.overflows !== 'true') return;

    const { content, toggleButton } = this.refs;
    const startHeight = content.getBoundingClientRect().height;
    const willExpand = !this.#expanded;

    this.#expanded = willExpand;
    this.dataset.expanded = String(willExpand);
    toggleButton.setAttribute('aria-expanded', String(willExpand));

    content.style.maxHeight = 'none';
    const collapsedHeight = this.#measureCollapsedHeight();
    const endHeight = willExpand ? content.scrollHeight : collapsedHeight;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      content.style.height = willExpand ? 'auto' : `${collapsedHeight}px`;
      content.style.overflow = willExpand ? '' : 'hidden';
      return;
    }

    this.#animation?.cancel();
    content.style.overflow = 'hidden';

    this.#animation = content.animate(
      {
        height: [`${startHeight}px`, `${endHeight}px`],
      },
      {
        duration: this.#animationDuration,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    );

    this.#animation.onfinish = () => {
      if (this.#expanded) {
        content.style.height = 'auto';
        content.style.overflow = '';
      } else {
        content.style.height = `${collapsedHeight}px`;
        content.style.overflow = 'hidden';
      }
      this.#animation = undefined;
    };
  }

  #setupObserver() {
    this.#resizeObserver?.disconnect();
    if (typeof ResizeObserver === 'undefined') return;

    this.#resizeObserver = new ResizeObserver(() => {
      if (!this.#animation) {
        this.#syncLayout();
      }
    });

    this.#resizeObserver.observe(this);
  }

  #syncLayout() {
    const { content, toggleButton } = this.refs;
    const collapsedHeight = this.#measureCollapsedHeight();

    const prevHeight = content.style.height;
    const prevMaxHeight = content.style.maxHeight;
    content.style.height = 'auto';
    content.style.maxHeight = 'none';
    const fullHeight = content.scrollHeight;

    const overflows = fullHeight > collapsedHeight + 4;
    this.dataset.overflows = String(overflows);

    if (!overflows) {
      toggleButton.hidden = true;
      content.style.height = 'auto';
      content.style.maxHeight = 'none';
      content.style.overflow = '';
      return;
    }

    toggleButton.hidden = false;

    if (this.#expanded) {
      content.style.height = 'auto';
      content.style.maxHeight = 'none';
      content.style.overflow = '';
    } else {
      content.style.height = `${collapsedHeight}px`;
      content.style.maxHeight = prevMaxHeight === 'none' ? '' : prevMaxHeight;
      content.style.overflow = 'hidden';
      void prevHeight;
    }
  }

  #measureCollapsedHeight() {
    const { content } = this.refs;
    const maxLines = Math.max(1, Number(this.dataset.maxLines || 7));
    const sample = content.querySelector('p, li, rte-formatter, div') || content;
    const computed = window.getComputedStyle(sample);
    let lineHeight = parseFloat(computed.lineHeight);

    if (!Number.isFinite(lineHeight)) {
      const fontSize = parseFloat(computed.fontSize) || 14;
      lineHeight = fontSize * 1.7;
    }

    return Math.round(lineHeight * maxLines);
  }
}

if (!customElements.get('product-description-toggle')) {
  customElements.define('product-description-toggle', ProductDescriptionToggle);
}
