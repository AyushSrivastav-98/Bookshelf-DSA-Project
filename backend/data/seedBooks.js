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
  }
];

module.exports = seedBooks;
