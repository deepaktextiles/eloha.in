import { Component } from '@theme/component';

/**
 * Mobile Sort Sheet component.
 * Bridges mobile sort radio options in #sort-drawer to the active FacetsFormComponent
 * so active filters are preserved when changing sort order on mobile.
 */
class MobileSortSheet extends Component {
  /**
   * Handles radio input change inside the mobile sort drawer.
   * @param {Event} event - The change event from a sort radio input.
   */
  handleSortChange = (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target.name !== 'mobile_sort_by') return;

    this.#syncSelectedVisuals(target.value);
    this.#applySortValue(target.value);
    this.#closeDrawer();
  };

  /**
   * Closes the drawer if the user taps an already-selected sort option.
   * @param {MouseEvent} event - The click event on a sort option.
   */
  handleOptionClick = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const optionLabel = target.closest('.mobile-sort-sheet__option');
    if (!optionLabel) return;

    const input = optionLabel.querySelector('input[name="mobile_sort_by"]');
    if (input instanceof HTMLInputElement && input.checked && input.dataset.previouslyChecked === 'true') {
      this.#closeDrawer();
    }
  };

  connectedCallback() {
    super.connectedCallback();
    this.#markCheckedInput();
  }

  updatedCallback() {
    super.updatedCallback();
    this.#markCheckedInput();
  }

  /**
   * Tracks which radio was already checked before interaction.
   */
  #markCheckedInput() {
    const inputs = this.querySelectorAll('input[name="mobile_sort_by"]');
    for (const input of inputs) {
      if (input instanceof HTMLInputElement) {
        input.dataset.previouslyChecked = input.checked ? 'true' : 'false';
      }
    }
  }

  /**
   * Updates checked attributes on option labels for immediate visual feedback.
   * @param {string} value - The selected sort_by value.
   */
  #syncSelectedVisuals(value) {
    const options = this.querySelectorAll('.mobile-sort-sheet__option');
    for (const option of options) {
      const input = option.querySelector('input[name="mobile_sort_by"]');
      if (input instanceof HTMLInputElement) {
        const isMatch = input.value === value;
        input.checked = isMatch;
        input.dataset.previouslyChecked = isMatch ? 'true' : 'false';
        option.classList.toggle('is-selected', isMatch);
      }
    }
  }

  /**
   * Syncs the chosen sort_by value into the active facets form or falls back to URL navigation.
   * @param {string} sortValue - The sort_by query parameter value.
   */
  #applySortValue(sortValue) {
    const sectionId = this.dataset.sectionId;
    const sectionRoot =
      (sectionId ? document.getElementById(`shopify-section-${sectionId}`) : null) ||
      this.closest('.shopify-section');

    if (sectionRoot) {
      const overflowComponent = sectionId
        ? document.getElementById(`FacetFiltersFormComponent--${sectionId}-overflow`)
        : null;
      const searchScopes = overflowComponent ? [overflowComponent, sectionRoot] : [sectionRoot];

      for (const scope of searchScopes) {
        const select = scope.querySelector('select[name="sort_by"]:not(:disabled)');
        if (select instanceof HTMLSelectElement) {
          select.value = sortValue;
          select.dispatchEvent(new Event('change', { bubbles: true }));
          return;
        }

        const radio = scope.querySelector(`input[name="sort_by"][value="${CSS.escape(sortValue)}"]:not(:disabled)`);
        if (radio instanceof HTMLInputElement) {
          radio.checked = true;
          radio.dispatchEvent(new Event('change', { bubbles: true }));
          return;
        }
      }
    }

    const url = new URL(window.location.href);
    url.searchParams.set('sort_by', sortValue);
    window.location.assign(url.toString());
  }

  /**
   * Closes the enclosing theme-drawer if present.
   */
  #closeDrawer() {
    const drawer = this.closest('theme-drawer');
    if (drawer && typeof drawer.close === 'function') {
      drawer.close();
    }
  }
}

if (!customElements.get('mobile-sort-sheet')) {
  customElements.define('mobile-sort-sheet', MobileSortSheet);
}
