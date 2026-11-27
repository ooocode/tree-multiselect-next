import * as Util from './utility/index.js';

export default class UiBuilder {
  el: HTMLElement;
  treeContainer: HTMLElement;
  selectionContainer: HTMLElement;
  // still created when hidden so callers never deal with a null container;
  // `hasSidePanel` is what tells them whether anything in it is reachable
  selectedContainer: HTMLElement;
  hasSidePanel: boolean;

  constructor (el: HTMLElement, hideSidePanel: boolean) {
    let tree = Util.dom.createNode('div', { class: 'tree-multiselect' });

    let selections = Util.dom.createNode('div', { class: 'selections' });
    if (hideSidePanel) {
      selections.classList.add('no-border');
    }
    tree.appendChild(selections);

    let selected = Util.dom.createNode('div', { class: 'selected' });
    if (!hideSidePanel) {
      tree.appendChild(selected);
    }

    this.el = el;
    this.treeContainer = tree;
    this.selectionContainer = selections;
    this.selectedContainer = selected;
    this.hasSidePanel = !hideSidePanel;
  }

  attach (): void {
    let parentNode = this.el.parentNode;
    if (parentNode) {
      parentNode.insertBefore(this.treeContainer, this.el.nextSibling);
    }
  }

  remove (): void {
    this.treeContainer.remove();
  }
}
