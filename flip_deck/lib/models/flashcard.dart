class Flashcard {
  final String id;
  final String front;
  final String back;
  final String example;
  final String category;
  bool isLearned;
  bool needsReview;
  bool wasInReview;

  Flashcard({
    required this.id,
    required this.front,
    required this.back,
    this.example = '',
    this.category = 'Загальне',
    this.isLearned = false,
    this.needsReview = false,
    this.wasInReview = false,
  });

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'front': front,
      'back': back,
      'example': example,
      'category': category,
      'isLearned': isLearned,
      'needsReview': needsReview,
      'wasInReview': wasInReview,
    };
  }

  factory Flashcard.fromJson(Map<String, dynamic> json) {
    return Flashcard(
      id: (json['id'] ?? DateTime.now().millisecondsSinceEpoch).toString(),
      front: (json['front'] ?? '').toString(),
      back: (json['back'] ?? '').toString(),
      example: (json['example'] ?? '').toString(),
      category: (json['category'] ?? 'Загальне').toString(),
      isLearned: json['isLearned'] == true,
      needsReview: json['needsReview'] == true,
      wasInReview: json['wasInReview'] == true,
    );
  }
}