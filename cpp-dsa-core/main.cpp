#include <algorithm>
#include <iostream>
#include <queue>
#include <stdexcept>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <vector>

using namespace std;

struct Book {
    int id;
    string title;
    string author;
    string category;
    double rating;
    int students;
};

class TrieNode {
public:
    unordered_map<char, TrieNode*> children;
    vector<string> words;
    bool isEnd = false;

    ~TrieNode() {
        for (auto& entry : children) {
            delete entry.second;
        }
    }
};

class Trie {
private:
    TrieNode* root;

    void collect(TrieNode* node, vector<string>& result) const {
        if (!node || result.size() >= 5) {
            return;
        }

        if (node->isEnd) {
            for (const string& word : node->words) {
                if (result.size() >= 5) {
                    return;
                }
                result.push_back(word);
            }
        }

        for (auto& entry : node->children) {
            collect(entry.second, result);
        }
    }

public:
    Trie() {
        root = new TrieNode();
    }

    ~Trie() {
        delete root;
    }

    void insert(const string& word) {
        TrieNode* current = root;
        for (char ch : word) {
            char key = static_cast<char>(tolower(ch));
            if (!current->children.count(key)) {
                current->children[key] = new TrieNode();
            }
            current = current->children[key];
        }
        current->isEnd = true;
        current->words.push_back(word);
    }

    vector<string> autocomplete(const string& prefix) const {
        TrieNode* current = root;
        for (char ch : prefix) {
            char key = static_cast<char>(tolower(ch));
            if (!current->children.count(key)) {
                return {};
            }
            current = current->children[key];
        }

        vector<string> result;
        collect(current, result);
        return result;
    }
};

class MinHeap {
private:
    struct Entry {
        int bookId;
        double score;
    };

    struct Compare {
        bool operator()(const Entry& first, const Entry& second) const {
            return first.score > second.score;
        }
    };

    size_t limit;
    priority_queue<Entry, vector<Entry>, Compare> heap;

public:
    explicit MinHeap(size_t topK) : limit(topK) {}

    void push(int bookId, double score) {
        if (limit == 0) {
            return;
        }

        if (heap.size() < limit) {
            heap.push({bookId, score});
            return;
        }

        if (score > heap.top().score) {
            heap.pop();
            heap.push({bookId, score});
        }
    }

    vector<pair<int, double>> sortedDescending() {
        vector<pair<int, double>> result;
        while (!heap.empty()) {
            result.push_back({heap.top().bookId, heap.top().score});
            heap.pop();
        }

        reverse(result.begin(), result.end());
        return result;
    }
};

class RecommendationGraph {
private:
    unordered_map<int, unordered_map<int, double>> userToBooks;
    unordered_map<int, unordered_map<int, double>> bookToUsers;

public:
    void addInteraction(int userId, int bookId, double weight) {
        userToBooks[userId][bookId] += weight;
        bookToUsers[bookId][userId] += weight;
    }

    vector<int> bfsSimilarBooks(int userId, int maxDepth = 2) const {
        if (!userToBooks.count(userId)) {
            return {};
        }

        queue<pair<string, int>> bfsQueue;
        unordered_set<string> visitedNodes;
        unordered_set<int> ownedBooks;
        vector<int> discoveredBooks;

        for (const auto& entry : userToBooks.at(userId)) {
            int bookId = entry.first;
            ownedBooks.insert(bookId);
            bfsQueue.push({"b" + to_string(bookId), 0});
            visitedNodes.insert("b" + to_string(bookId));
        }

        while (!bfsQueue.empty()) {
            pair<string, int> currentEntry = bfsQueue.front();
            string node = currentEntry.first;
            int depth = currentEntry.second;
            bfsQueue.pop();

            if (depth >= maxDepth) {
                continue;
            }

            char type = node[0];
            int id = stoi(node.substr(1));

            if (type == 'b' && bookToUsers.count(id)) {
                for (const auto& edge : bookToUsers.at(id)) {
                    string next = "u" + to_string(edge.first);
                    if (!visitedNodes.count(next)) {
                        visitedNodes.insert(next);
                        bfsQueue.push(make_pair(next, depth + 1));
                    }
                }
            }

            if (type == 'u' && userToBooks.count(id)) {
                for (const auto& edge : userToBooks.at(id)) {
                    int bookId = edge.first;
                    string next = "b" + to_string(bookId);
                    if (!visitedNodes.count(next)) {
                        visitedNodes.insert(next);
                        bfsQueue.push(make_pair(next, depth + 1));
                        if (!ownedBooks.count(bookId)) {
                            discoveredBooks.push_back(bookId);
                        }
                    }
                }
            }
        }

        return discoveredBooks;
    }
};

class StudentHashTable {
private:
    unordered_map<string, int> studentIdToUserId;

public:
    bool addStudent(const string& studentId, int userId) {
        if (studentIdToUserId.count(studentId)) {
            return false;
        }
        studentIdToUserId[studentId] = userId;
        return true;
    }

    bool exists(const string& studentId) const {
        return studentIdToUserId.count(studentId) > 0;
    }
};

class RecentlyViewedStack {
private:
    vector<int> stackData;

public:
    void push(int bookId) {
        stackData.push_back(bookId);
    }

    int pop() {
        if (stackData.empty()) {
            throw runtime_error("Recently viewed stack is empty.");
        }
        int topBook = stackData.back();
        stackData.pop_back();
        return topBook;
    }
};

class BookRequestQueue {
private:
    queue<pair<int, int>> requests;

public:
    void enqueue(int userId, int bookId) {
        requests.push({userId, bookId});
    }

    pair<int, int> processNext() {
        if (requests.empty()) {
            throw runtime_error("Book request queue is empty.");
        }
        pair<int, int> request = requests.front();
        requests.pop();
        return request;
    }
};

void merge(vector<Book>& books, int left, int mid, int right) {
    vector<Book> leftSide(books.begin() + left, books.begin() + mid + 1);
    vector<Book> rightSide(books.begin() + mid + 1, books.begin() + right + 1);
    int i = 0;
    int j = 0;
    int k = left;

    while (i < static_cast<int>(leftSide.size()) && j < static_cast<int>(rightSide.size())) {
        if (leftSide[i].rating >= rightSide[j].rating) {
            books[k++] = leftSide[i++];
        } else {
            books[k++] = rightSide[j++];
        }
    }

    while (i < static_cast<int>(leftSide.size())) {
        books[k++] = leftSide[i++];
    }

    while (j < static_cast<int>(rightSide.size())) {
        books[k++] = rightSide[j++];
    }
}

void mergeSortByRating(vector<Book>& books, int left, int right) {
    if (left >= right) {
        return;
    }

    int mid = left + (right - left) / 2;
    mergeSortByRating(books, left, mid);
    mergeSortByRating(books, mid + 1, right);
    merge(books, left, mid, right);
}

int binarySearchByTitle(const vector<Book>& sortedBooks, const string& title) {
    int left = 0;
    int right = static_cast<int>(sortedBooks.size()) - 1;

    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (sortedBooks[mid].title == title) {
            return mid;
        }
        if (sortedBooks[mid].title < title) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return -1;
}

int main() {
    vector<Book> books = {
        {1, "Clean Code Campus Edition", "Robert C. Martin", "Software Engineering", 4.8, 1284},
        {2, "Designing Data-Intensive Applications", "Martin Kleppmann", "Data Systems", 4.9, 903},
        {3, "The Design of Everyday Things", "Don Norman", "Design", 4.7, 1110},
        {4, "Computer Architecture", "John Hennessy", "Computer Science", 4.6, 672},
        {5, "Introduction to Algorithms", "Cormen", "Algorithms", 4.8, 1490}
    };

    Trie trie;
    for (const Book& book : books) {
        trie.insert(book.title);
        trie.insert(book.author);
    }

    StudentHashTable students;
    cout << "Add student 24012: " << (students.addStudent("24012", 1) ? "success" : "duplicate") << endl;
    cout << "Add student 24012 again: " << (students.addStudent("24012", 2) ? "success" : "duplicate") << endl;

    RecommendationGraph graph;
    graph.addInteraction(1, 1, 1.25);
    graph.addInteraction(1, 5, 5.8);
    graph.addInteraction(2, 5, 5.5);
    graph.addInteraction(2, 2, 5.9);
    graph.addInteraction(3, 1, 4.8);
    graph.addInteraction(3, 3, 5.2);

    MinHeap topBooks(3);
    for (const Book& book : books) {
        topBooks.push(book.id, book.rating + book.students / 1000.0);
    }

    RecentlyViewedStack recentlyViewed;
    recentlyViewed.push(2);
    recentlyViewed.push(5);

    BookRequestQueue requestQueue;
    requestQueue.enqueue(1, 4);
    requestQueue.enqueue(2, 3);

    cout << "\nTrie autocomplete for 'de':" << endl;
    for (const string& word : trie.autocomplete("de")) {
        cout << "- " << word << endl;
    }

    cout << "\nBFS recommendation candidates for user 1:" << endl;
    for (int bookId : graph.bfsSimilarBooks(1)) {
        cout << "- Book ID " << bookId << endl;
    }

    cout << "\nTop books using Min Heap:" << endl;
    for (const auto& entry : topBooks.sortedDescending()) {
        cout << "- Book ID " << entry.first << " score " << entry.second << endl;
    }

    cout << "\nRecently viewed stack pop: Book ID " << recentlyViewed.pop() << endl;

    auto request = requestQueue.processNext();
    cout << "Book request queue processed: user " << request.first << " requested book " << request.second << endl;

    vector<Book> byRating = books;
    mergeSortByRating(byRating, 0, static_cast<int>(byRating.size()) - 1);
    cout << "\nMerge sort by rating:" << endl;
    for (const Book& book : byRating) {
        cout << "- " << book.title << " (" << book.rating << ")" << endl;
    }

    vector<Book> byTitle = books;
    sort(byTitle.begin(), byTitle.end(), [](const Book& first, const Book& second) {
        return first.title < second.title;
    });

    int foundIndex = binarySearchByTitle(byTitle, "Introduction to Algorithms");
    cout << "\nBinary search result for Introduction to Algorithms: index " << foundIndex << endl;

    return 0;
}
