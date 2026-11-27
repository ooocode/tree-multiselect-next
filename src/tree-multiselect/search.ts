import * as Util from './utility/index.js';
import { DEFAULT_SEARCH_PARAMS } from './types.js';

import type AstNode from './ast/node.js';
import type Item from './ast/item.js';
import type Section from './ast/section.js';
import type { TreeMultiselectSearchParam } from './types.js';

const MAX_SAMPLE_SIZE = 3;

export default class Search {
  // key: at most three-letter combination, value: array of data-key
  index: Map<string, number[]>;

  // key: data-key, value: DOM node
  astItems: Record<string, Item>;

  astSections: Record<string, Section>;

  searchParams!: TreeMultiselectSearchParam[];

  constructor (astItems: Record<string, Item>, astSections: Record<string, Section>, searchParams: TreeMultiselectSearchParam[]) {
    this.index = new Map();

    this.astItems = astItems;

    this.astSections = astSections;

    this.setSearchParams(searchParams);

    this.buildIndex();
  }

  setSearchParams (searchParams: TreeMultiselectSearchParam[]): void {
    Util.assert(Array.isArray(searchParams));

    let allowedParams = new Set<string>(DEFAULT_SEARCH_PARAMS);
    this.searchParams = searchParams.filter((param) => allowedParams.has(param));
  }

  buildIndex (): void {
    // trigrams
    for (let astItemKey in this.astItems) {
      let astItem = this.astItems[astItemKey];
      for (let ii = 0; ii < this.searchParams.length; ++ii) {
        let searchWord = astItem[this.searchParams[ii]] as unknown;
        if (!searchWord && searchWord !== 0) {
          continue;
        }

        let words = String(searchWord).toLowerCase().split(' ');
        for (let jj = 0; jj < words.length; ++jj) {
          this._addToIndex(words[jj], astItem.id as number);
        }
      }
    }
  }

  _addToIndex (key: string, id: number): void {
    for (let sampleSize = 1; sampleSize <= MAX_SAMPLE_SIZE; ++sampleSize) {
      for (let startOffset = 0; startOffset < key.length - sampleSize + 1; ++startOffset) {
        let minikey = key.substring(startOffset, startOffset + sampleSize);

        let ids = this.index.get(minikey);
        if (!ids) {
          ids = [];
          this.index.set(minikey, ids);
        }

        // don't duplicate
        // this takes advantage of the fact that the minikeys with same id's are added sequentially
        let length = ids.length;
        if (length === 0 || ids[length - 1] !== id) {
          ids.push(id);
        }
      }
    }
  }

  search (value: string): void {
    value = value.trim();

    if (!value) {
      clearSearchHits(this.astItems);
      clearSearchHits(this.astSections);
      return;
    }

    value = value.toLowerCase();

    let searchWords = value.split(' ').filter(word => word);
    let searchChunks: number[][] = [];
    for (let ii = 0; ii < searchWords.length; ++ii) {
      let chunks = splitWord(searchWords[ii]);
      for (let jj = 0; jj < chunks.length; ++jj) {
        searchChunks.push(this.index.get(chunks[jj]) || []);
      }
    }

    let matchedNodeIds = Util.array.intersectMany(searchChunks);

    // now we have id's that match search query
    this.handleNodeVisibilities(matchedNodeIds);
  }

  handleNodeVisibilities (shownNodeIds: number[]): void {
    let shownNodeIdsSet = new Set(shownNodeIds);
    let sectionsToNotHide = new Set<number>();
    for (let ii = 0; ii < shownNodeIds.length; ++ii) {
      let node = this.astItems[shownNodeIds[ii]].node as HTMLElement;

      // now search for parent sections
      node = node.parentElement as HTMLElement;
      while (node && !node.classList.contains('tree-multiselect')) {
        if (node.classList.contains('section')) {
          let key = Util.getKey(node);
          Util.assert(key || key === 0);
          if (sectionsToNotHide.has(key)) {
            break;
          } else {
            sectionsToNotHide.add(key);
          }
        }
        node = node.parentElement as HTMLElement;
      }
    }

    // hide selections; each node remembers what it last wrote, so no-op
    // markers cost a comparison instead of a DOM write
    syncSearchHits(this.astItems, shownNodeIdsSet);
    syncSearchHits(this.astSections, sectionsToNotHide);
  }
}

function syncSearchHits (nodes: Record<string, AstNode>, shouldHit: Set<number>): void {
  for (let id in nodes) {
    nodes[id].setSearchHit(shouldHit.has(Number(id)));
  }
}

function clearSearchHits (nodes: Record<string, AstNode>): void {
  for (let id in nodes) {
    nodes[id].clearSearchHit();
  }
}

// split word into three letter (or less) pieces
function splitWord (word: string): string[] {
  Util.assert(word);

  if (word.length < MAX_SAMPLE_SIZE) {
    return [word];
  }

  let chunks: string[] = [];
  for (let ii = 0; ii < word.length - MAX_SAMPLE_SIZE + 1; ++ii) {
    chunks.push(word.substring(ii, ii + MAX_SAMPLE_SIZE));
  }
  return chunks;
}
