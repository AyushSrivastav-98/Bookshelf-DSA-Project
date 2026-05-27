# C++ DSA Core

This folder contains the C++ DSA implementation for the BookShelf project.

The web application is still built with React and Node.js, but this folder proves the core DSA concepts in C++ for project evaluation.

## DSA Elements Included

- Trie for book title and author autocomplete
- Graph with BFS for recommendation discovery
- Min Heap / Priority Queue for Top-K books
- Hash Table for fast student ID lookup and duplicate checking
- Stack for recently viewed books
- Queue for book request processing
- Merge Sort for sorting books by rating
- Binary Search for exact title lookup after sorting

## Compile

From the project root:

```bash
cd cpp-dsa-core
g++ -std=c++17 main.cpp -o bookshelf_dsa
```

## Run

```bash
./bookshelf_dsa
```

On Windows PowerShell:

```powershell
.\bookshelf_dsa.exe
```

## Mapping To Web App

| C++ DSA element | Web app feature |
| --- | --- |
| Trie | Search autocomplete |
| Graph + BFS | Similar-user recommendations |
| Min Heap | Top recommended books |
| Hash Table | Student ID uniqueness check |
| Stack | Recently viewed books |
| Queue | Book request processing |
| Merge Sort | Sort books by rating |
| Binary Search | Find a title in sorted catalog |
