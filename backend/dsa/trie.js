class TrieNode {
  constructor() {
    this.children = {};
    this.isEnd = false;
    this.words = new Set();
  }
}

class Trie {
  constructor() {
    this.root = new TrieNode();
  }

  insert(word) {
    if (!word) {
      return;
    }

    let node = this.root;

    for (const char of word.toLowerCase()) {
      if (!node.children[char]) {
        node.children[char] = new TrieNode();
      }
      node = node.children[char];
    }

    node.isEnd = true;
    node.words.add(word);
  }

  clear() {
    this.root = new TrieNode();
  }

  search(prefix) {
    let node = this.root;

    for (const char of prefix.toLowerCase()) {
      if (!node.children[char]) {
        return [];
      }
      node = node.children[char];
    }

    const results = [];

    function dfs(currentNode) {
      if (currentNode.isEnd) {
        results.push(...currentNode.words);
      }

      for (const key in currentNode.children) {
        dfs(currentNode.children[key]);
      }
    }

    dfs(node);
    return [...new Set(results)].slice(0, 5);
  }
}

module.exports = Trie;
