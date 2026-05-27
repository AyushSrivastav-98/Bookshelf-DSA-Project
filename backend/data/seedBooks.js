const seedBooks = [
  {
    externalId: "seed-clean-code-campus-edition",
    title: "Clean Code Campus Edition",
    author: "Robert C. Martin",
    category: "Software Engineering",
    difficulty: "Medium",
    readability: "Highly readable",
    tags: ["Medium difficulty", "Highly readable", "Project friendly"],
    cover:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80",
    rating: 4.8,
    ratingsCount: 1284,
    pageCount: 464,
    description:
      "A practical guide to writing maintainable code that still feels approachable for semester projects and internships.",
    feedback: [
      "Great for students building real-world coding habits.",
      "Dense in places, but the examples stay useful.",
      "Best read alongside a software design class."
    ]
  },
  {
    externalId: "seed-designing-data-intensive-applications",
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    category: "Data Systems",
    difficulty: "Advanced",
    readability: "Deep dive",
    tags: ["Advanced", "Systems thinking", "Worth revisiting"],
    cover:
      "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=600&q=80",
    rating: 4.9,
    ratingsCount: 903,
    pageCount: 616,
    description:
      "A modern systems book that helps students connect distributed systems, databases, and production architecture.",
    feedback: [
      "Excellent once you've seen databases and networks before.",
      "Heavy but incredibly rewarding for backend interviews.",
      "A must-save for capstone season."
    ]
  },
  {
    externalId: "seed-design-of-everyday-things",
    title: "The Design of Everyday Things",
    author: "Don Norman",
    category: "Design",
    difficulty: "Too early",
    readability: "Highly readable",
    tags: ["Too early", "Highly readable", "User empathy"],
    cover:
      "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=600&q=80",
    rating: 4.7,
    ratingsCount: 1110,
    pageCount: 368,
    description:
      "A foundational design book that introduces usability thinking in a clear, engaging way for any student.",
    feedback: [
      "Perfect starter read for UI/UX students.",
      "Makes you notice bad interfaces everywhere.",
      "Very readable even outside design majors."
    ]
  },
  {
    externalId: "seed-computer-architecture",
    title: "Computer Architecture: A Quantitative Approach",
    author: "John Hennessy",
    category: "Computer Science",
    difficulty: "Advanced",
    readability: "Reference-heavy",
    tags: ["Advanced", "Exam prep", "Detailed"],
    cover:
      "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80",
    rating: 4.6,
    ratingsCount: 672,
    pageCount: 856,
    description:
      "A rigorous architecture text for students moving into performance, processors, and low-level systems.",
    feedback: [
      "Not casual reading, but unbeatable for depth.",
      "A lifesaver in advanced architecture courses.",
      "Use the tag filters before jumping in."
    ]
  },
  {
    externalId: "seed-introduction-to-algorithms",
    title: "Introduction to Algorithms",
    author: "Cormen, Leiserson, Rivest, Stein",
    category: "Algorithms",
    difficulty: "Advanced",
    readability: "Structured",
    tags: ["Advanced", "Core theory", "Interview staple"],
    cover:
      "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=600&q=80",
    rating: 4.8,
    ratingsCount: 1490,
    pageCount: 1312,
    description:
      "The classic algorithms reference for students who want a serious academic and interview-ready foundation.",
    feedback: [
      "Better as a semester companion than a cover-to-cover read.",
      "Excellent problem-solving resource.",
      "A little intimidating at first."
    ]
  },
  {
    externalId: "seed-grokking-algorithms",
    title: "Grokking Algorithms",
    author: "Aditya Bhargava",
    category: "Algorithms",
    difficulty: "Too early",
    readability: "Highly readable",
    tags: ["Too early", "Visual learning", "Interview starter"],
    cover:
      "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80",
    rating: 4.6,
    ratingsCount: 820,
    pageCount: 256,
    description:
      "A beginner-friendly algorithms book with visual explanations and practical examples.",
    feedback: ["Excellent first DSA book.", "Great before jumping into CLRS.", "Very easy to revise."]
  },
  {
    externalId: "seed-cracking-coding-interview",
    title: "Cracking the Coding Interview",
    author: "Gayle Laakmann McDowell",
    category: "Interview Prep",
    difficulty: "Medium",
    readability: "Structured",
    tags: ["Interview staple", "Practice heavy", "DSA"],
    cover:
      "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=80",
    rating: 4.5,
    ratingsCount: 1350,
    pageCount: 708,
    description:
      "A practical interview preparation book covering arrays, trees, graphs, recursion, and system design basics.",
    feedback: ["Best with daily practice.", "Good question patterns.", "Helpful for placements."]
  },
  {
    externalId: "seed-database-system-concepts",
    title: "Database System Concepts",
    author: "Abraham Silberschatz, Henry Korth, S. Sudarshan",
    category: "Databases",
    difficulty: "Advanced",
    readability: "Reference-heavy",
    tags: ["DBMS", "Transactions", "Exam prep"],
    cover:
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80",
    rating: 4.4,
    ratingsCount: 740,
    pageCount: 1376,
    description:
      "A detailed database systems reference covering relational models, SQL, indexing, transactions, and recovery.",
    feedback: ["Strong DBMS reference.", "Use chapters selectively.", "Great for university exams."]
  },
  {
    externalId: "seed-operating-system-concepts",
    title: "Operating System Concepts",
    author: "Abraham Silberschatz, Peter Galvin, Greg Gagne",
    category: "Operating Systems",
    difficulty: "Advanced",
    readability: "Structured",
    tags: ["OS", "Processes", "Memory"],
    cover:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80",
    rating: 4.5,
    ratingsCount: 980,
    pageCount: 976,
    description:
      "A classic operating systems book for process management, memory, file systems, and concurrency.",
    feedback: ["Very useful for OS papers.", "Strong concurrency chapters.", "Pair with lab work."]
  },
  {
    externalId: "seed-computer-networking-top-down",
    title: "Computer Networking: A Top-Down Approach",
    author: "James Kurose, Keith Ross",
    category: "Computer Networks",
    difficulty: "Medium",
    readability: "Highly readable",
    tags: ["Networking", "Protocols", "Layered design"],
    cover:
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80",
    rating: 4.6,
    ratingsCount: 890,
    pageCount: 864,
    description:
      "A readable networking text that starts from applications and works down through transport, network, and link layers.",
    feedback: ["Best networking starter.", "Clear protocol flow.", "Good diagrams."]
  },
  {
    externalId: "seed-art-computer-programming",
    title: "The Art of Computer Programming",
    author: "Donald Knuth",
    category: "Computer Science",
    difficulty: "Advanced",
    readability: "Reference-heavy",
    tags: ["Theory", "Algorithms", "Deep dive"],
    cover:
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=600&q=80",
    rating: 4.7,
    ratingsCount: 620,
    pageCount: 672,
    description:
      "A rigorous computer science classic for students who want deep algorithmic foundations.",
    feedback: ["Not casual reading.", "Excellent for theory lovers.", "Use as reference."]
  },
  {
    externalId: "seed-effective-java",
    title: "Effective Java",
    author: "Joshua Bloch",
    category: "Programming",
    difficulty: "Medium",
    readability: "Highly readable",
    tags: ["Java", "Best practices", "Clean code"],
    cover:
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=600&q=80",
    rating: 4.8,
    ratingsCount: 1040,
    pageCount: 416,
    description:
      "A focused guide to writing reliable, maintainable Java using proven language patterns.",
    feedback: ["Great after Java basics.", "Short but dense.", "Useful for project code."]
  },
  {
    externalId: "seed-refactoring",
    title: "Refactoring",
    author: "Martin Fowler",
    category: "Software Engineering",
    difficulty: "Medium",
    readability: "Structured",
    tags: ["Code quality", "Design", "Maintenance"],
    cover:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=600&q=80",
    rating: 4.6,
    ratingsCount: 680,
    pageCount: 448,
    description:
      "A practical guide to improving existing code structure without changing behavior.",
    feedback: ["Great for team projects.", "Teaches disciplined cleanup.", "Best after OOP basics."]
  },
  {
    externalId: "seed-patterns-enterprise-application-architecture",
    title: "Patterns of Enterprise Application Architecture",
    author: "Martin Fowler",
    category: "Software Architecture",
    difficulty: "Advanced",
    readability: "Reference-heavy",
    tags: ["Architecture", "Patterns", "Backend"],
    cover:
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=600&q=80",
    rating: 4.3,
    ratingsCount: 430,
    pageCount: 560,
    description:
      "A catalog of enterprise architecture patterns for backend applications and data access design.",
    feedback: ["Useful for backend design.", "Reference style.", "Good for advanced projects."]
  },
  {
    externalId: "seed-system-design-interview",
    title: "System Design Interview",
    author: "Alex Xu",
    category: "System Design",
    difficulty: "Medium",
    readability: "Highly readable",
    tags: ["System design", "Scalability", "Interview prep"],
    cover:
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=600&q=80",
    rating: 4.5,
    ratingsCount: 1160,
    pageCount: 320,
    description:
      "A concise guide to common system design interview problems and scalable architecture tradeoffs.",
    feedback: ["Placement friendly.", "Good diagrams.", "Easy to revise quickly."]
  },
  {
    externalId: "seed-head-first-design-patterns",
    title: "Head First Design Patterns",
    author: "Eric Freeman, Elisabeth Robson",
    category: "Software Design",
    difficulty: "Too early",
    readability: "Highly readable",
    tags: ["Design patterns", "OOP", "Visual learning"],
    cover:
      "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=600&q=80",
    rating: 4.4,
    ratingsCount: 910,
    pageCount: 694,
    description:
      "A visual and approachable introduction to object-oriented design patterns.",
    feedback: ["Fun for OOP learners.", "Memorable examples.", "Good before advanced architecture."]
  },
  {
    externalId: "seed-python-crash-course",
    title: "Python Crash Course",
    author: "Eric Matthes",
    category: "Programming",
    difficulty: "Too early",
    readability: "Highly readable",
    tags: ["Python", "Beginner", "Projects"],
    cover:
      "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=600&q=80",
    rating: 4.7,
    ratingsCount: 1250,
    pageCount: 544,
    description:
      "A hands-on Python introduction with practical projects for new programmers.",
    feedback: ["Great first programming book.", "Project based.", "Very approachable."]
  },
  {
    externalId: "seed-you-dont-know-js",
    title: "You Don't Know JS Yet",
    author: "Kyle Simpson",
    category: "Web Development",
    difficulty: "Medium",
    readability: "Deep dive",
    tags: ["JavaScript", "Web", "Language internals"],
    cover:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80",
    rating: 4.5,
    ratingsCount: 760,
    pageCount: 278,
    description:
      "A deeper JavaScript series that explains the language mechanics behind everyday code.",
    feedback: ["Good after JS basics.", "Clears confusing concepts.", "Useful for frontend students."]
  },
  {
    externalId: "seed-learning-react",
    title: "Learning React",
    author: "Alex Banks, Eve Porcello",
    category: "Web Development",
    difficulty: "Medium",
    readability: "Highly readable",
    tags: ["React", "Frontend", "Components"],
    cover:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80",
    rating: 4.3,
    ratingsCount: 540,
    pageCount: 310,
    description:
      "A practical introduction to React components, hooks, and modern frontend development.",
    feedback: ["Good project companion.", "Clear examples.", "Best after JavaScript basics."]
  },
  {
    externalId: "seed-ai-modern-approach",
    title: "Artificial Intelligence: A Modern Approach",
    author: "Stuart Russell, Peter Norvig",
    category: "Artificial Intelligence",
    difficulty: "Advanced",
    readability: "Reference-heavy",
    tags: ["AI", "Search", "Machine learning"],
    cover:
      "https://images.unsplash.com/photo-1507146153580-69a1fe6d8aa1?auto=format&fit=crop&w=600&q=80",
    rating: 4.6,
    ratingsCount: 870,
    pageCount: 1152,
    description:
      "A comprehensive AI reference covering search, reasoning, planning, learning, and intelligent agents.",
    feedback: ["Strong AI foundation.", "Heavy but complete.", "Useful for advanced electives."]
  },
  {
    externalId: "seed-hands-on-machine-learning",
    title: "Hands-On Machine Learning",
    author: "Aurelien Geron",
    category: "Machine Learning",
    difficulty: "Medium",
    readability: "Structured",
    tags: ["ML", "Python", "Projects"],
    cover:
      "https://images.unsplash.com/photo-1507146153580-69a1fe6d8aa1?auto=format&fit=crop&w=600&q=80",
    rating: 4.8,
    ratingsCount: 1320,
    pageCount: 856,
    description:
      "A hands-on machine learning book using Python, scikit-learn, TensorFlow, and practical workflows.",
    feedback: ["Excellent ML project guide.", "Needs Python basics.", "Very practical."]
  },
  {
    externalId: "seed-linear-algebra-done-right",
    title: "Linear Algebra Done Right",
    author: "Sheldon Axler",
    category: "Mathematics",
    difficulty: "Advanced",
    readability: "Deep dive",
    tags: ["Linear algebra", "Math", "Theory"],
    cover:
      "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80",
    rating: 4.4,
    ratingsCount: 410,
    pageCount: 390,
    description:
      "A theory-oriented linear algebra text useful for students moving into ML, graphics, or advanced math.",
    feedback: ["Proof-heavy.", "Great for foundations.", "Not a quick exam book."]
  }
];

module.exports = seedBooks;
