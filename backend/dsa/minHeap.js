class MinHeap {
  constructor(limit) {
    this.limit = limit;
    this.values = [];
  }

  push(entry) {
    if (this.limit <= 0) {
      return;
    }

    if (this.values.length < this.limit) {
      this.values.push(entry);
      this.bubbleUp(this.values.length - 1);
      return;
    }

    if (entry.score <= this.values[0].score) {
      return;
    }

    this.values[0] = entry;
    this.bubbleDown(0);
  }

  bubbleUp(index) {
    let currentIndex = index;

    while (currentIndex > 0) {
      const parentIndex = Math.floor((currentIndex - 1) / 2);
      if (this.values[parentIndex].score <= this.values[currentIndex].score) {
        break;
      }

      [this.values[parentIndex], this.values[currentIndex]] = [
        this.values[currentIndex],
        this.values[parentIndex]
      ];
      currentIndex = parentIndex;
    }
  }

  bubbleDown(index) {
    let currentIndex = index;
    const length = this.values.length;

    while (true) {
      const left = currentIndex * 2 + 1;
      const right = currentIndex * 2 + 2;
      let smallest = currentIndex;

      if (left < length && this.values[left].score < this.values[smallest].score) {
        smallest = left;
      }

      if (right < length && this.values[right].score < this.values[smallest].score) {
        smallest = right;
      }

      if (smallest === currentIndex) {
        break;
      }

      [this.values[currentIndex], this.values[smallest]] = [
        this.values[smallest],
        this.values[currentIndex]
      ];
      currentIndex = smallest;
    }
  }

  toSortedArray() {
    return [...this.values].sort((first, second) => second.score - first.score);
  }
}

module.exports = MinHeap;
