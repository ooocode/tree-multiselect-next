const SEARCH_HIT_ATTR = 'searchhit';

// Shared behaviour for Item and Section: both own a DOM node that the
// `searchhit` attribute is written to, and both remember the last value they
// wrote so repeated searches only touch nodes whose visibility actually
// changed.
export default class AstNode {
  id: number | undefined;
  node: HTMLElement | null;
  // null means the attribute is absent (the node is not being filtered)
  searchHit: boolean | null;

  constructor () {
    this.node = null;
    this.searchHit = null;
  }

  setSearchHit (isSearchHit: boolean): void {
    if (this.searchHit === isSearchHit) {
      return;
    }
    this.searchHit = isSearchHit;
    if (this.node) {
      this.node.setAttribute(SEARCH_HIT_ATTR, isSearchHit ? 'true' : 'false');
    }
  }

  clearSearchHit (): void {
    if (this.searchHit === null) {
      return;
    }
    this.searchHit = null;
    if (this.node) {
      this.node.removeAttribute(SEARCH_HIT_ATTR);
    }
  }

  isNotSearchHit (): boolean {
    return this.searchHit === false;
  }
}
