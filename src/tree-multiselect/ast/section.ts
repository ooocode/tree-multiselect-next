import AstNode from './node.js';

import * as Util from '../utility/index.js';

import type Item from './item.js';

export interface SectionOptions {
  id?: number;
  name?: string;
}

export default class Section extends AstNode {
  name: string | undefined;
  items: (Item | Section)[];

  constructor (obj?: SectionOptions) {
    super();

    obj = obj || {};

    this.id = obj.id;
    this.name = obj.name;
    this.items = [];
  }

  isSection (): true {
    return true;
  }

  isItem (): false {
    return false;
  }

  render (createCheckboxes: boolean, disableCheckboxes: boolean): HTMLElement {
    if (!this.node) {
      this.node = Util.dom.createSection(this, createCheckboxes, disableCheckboxes);
    }
    return this.node;
  }
}
