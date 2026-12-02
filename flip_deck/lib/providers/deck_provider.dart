import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../models/flashcard.dart';

class DeckProvider extends ChangeNotifier {
  static const String _storageKey = 'flip_deck_cards_v4';
  static const String allCategories = 'Усі теми';

  List<Flashcard> _cards = [];
  String _selectedCategory = allCategories;
  bool _onlyReviewMode = false;
  bool _isLoading = false;
  String? _errorMessage;

  List<Flashcard> get cards => _cards;
  String get selectedCategory => _selectedCategory;
  bool get onlyReviewMode => _onlyReviewMode;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;

  List<String> get categories {
    final set = <String>{allCategories};
    for (final card in _cards) {
      if (card.category.trim().isNotEmpty) {
        set.add(card.category.trim());
      }
    }
    return set.toList();
  }

  List<Flashcard> get filteredCards {
    if (_selectedCategory == allCategories) return _cards;
    return _cards.where((c) => c.category == _selectedCategory).toList();
  }

  // Нові картки (не вивчені і не відкладені в окрему стопку повторення)
  List<Flashcard> get newCardsToStudy {
    return filteredCards
        .where((card) => !card.isLearned && !card.needsReview)
        .toList();
  }

  // Окрема стопка карток, які зараз на повторенні
  List<Flashcard> get reviewCardsToStudy {
    return filteredCards
        .where((card) => !card.isLearned && card.needsReview)
        .toList();
  }

  // Активна черга навчання залежно від вибраного режиму
  List<Flashcard> get cardsToStudy =>
      _onlyReviewMode ? reviewCardsToStudy : newCardsToStudy;

  int get learnedInSelectedCount =>
      filteredCards.where((card) => card.isLearned).length;

  int get reviewInSelectedCount => reviewCardsToStudy.length;

  // Скільки карток із тих, що були відправлені на повторення, уже успішно запам'ятали
  int get completedReviewInSelectedCount =>
      filteredCards.where((card) => card.wasInReview && card.isLearned).length;

  // Загальна кількість карток, які потрапляли у повторення в межах вибраної теми
  int get totalReviewSessionCount => filteredCards
      .where((card) => card.needsReview || (card.wasInReview && card.isLearned))
      .length;

  DeckProvider() {
    loadCards();
  }

  void selectCategory(String category) {
    _selectedCategory = category;
    notifyListeners();
  }

  void setOnlyReviewMode(bool value) {
    _onlyReviewMode = value;
    notifyListeners();
  }

  Future<void> loadCards() async {
    final prefs = await SharedPreferences.getInstance();
    final String? rawData = prefs.getString(_storageKey);

    if (rawData != null) {
      final List<dynamic> decoded = jsonDecode(rawData);
      _cards = decoded.map((item) => Flashcard.fromJson(item)).toList();
    } else {
      _cards = [
        // --- Подорожі та відпочинок ---
        Flashcard(
          id: '1',
          front: 'Itinerary',
          back: 'Детальний маршрут або план подорожі',
          example: 'Our itinerary includes three days in Rome and two in Florence.',
          category: 'Відпочинок',
        ),
        Flashcard(
          id: '2',
          front: 'Accommodation',
          back: 'Житло, місце проживання під час поїздки (готель, апартаменти)',
          example: 'We booked our accommodation near the city center.',
          category: 'Відпочинок',
        ),
        Flashcard(
          id: '3',
          front: 'Departure',
          back: 'Відправлення, виліт (рейсу, поїзда)',
          example: 'Please arrive at the airport two hours before departure.',
          category: 'Відпочинок',
        ),
        Flashcard(
          id: '4',
          front: 'Sightseeing',
          back: 'Огляд визначних пам’яток, екскурсії містом',
          example: 'We spent the whole afternoon sightseeing in the old town.',
          category: 'Відпочинок',
        ),
        Flashcard(
          id: '5',
          front: 'Luggage',
          back: 'Багаж, валізи',
          example: 'You are allowed to take one piece of hand luggage on board.',
          category: 'Відпочинок',
        ),

        // --- Повсякденне життя ---
        Flashcard(
          id: '6',
          front: 'Commute',
          back: 'Щоденна дорога на роботу чи навчання і назад',
          example: 'My morning commute takes about thirty minutes by bus.',
          category: 'Побут',
        ),
        Flashcard(
          id: '7',
          front: 'Groceries',
          back: 'Продукти харчування та товари для дому',
          example: 'I need to stop by the supermarket to buy some groceries.',
          category: 'Побут',
        ),
        Flashcard(
          id: '8',
          front: 'Errand',
          back: 'Дрібне побутове доручення або справа (сходити на пошту, в банк)',
          example: 'I have a few errands to run before lunch.',
          category: 'Побут',
        ),
        Flashcard(
          id: '9',
          front: 'Cozy',
          back: 'Затишний, теплий і комфортний',
          example: 'It was raining outside, so we stayed in a cozy cafe.',
          category: 'Побут',
        ),

        // --- Емоції та спілкування ---
        Flashcard(
          id: '10',
          front: 'Grateful',
          back: 'Вдячний',
          example: 'I am really grateful for all your help with the project.',
          category: 'Спілкування',
        ),
        Flashcard(
          id: '11',
          front: 'Overwhelmed',
          back: 'Перевантажений, приголомшений великою кількістю справ чи емоцій',
          example: 'He felt overwhelmed by the amount of tasks before the exam.',
          category: 'Спілкування',
        ),
        Flashcard(
          id: '12',
          front: 'Encourage',
          back: 'Підтримувати, надихати, підбадьорювати',
          example: 'Good teachers always encourage students to ask questions.',
          category: 'Спілкування',
        ),
        Flashcard(
          id: '13',
          front: 'Subtle',
          back: 'Тонкий, ледь помітний, делікатний',
          example: 'There is a subtle difference between these two English words.',
          category: 'Спілкування',
        ),
      ];
      await _saveToPrefs();
    }
    notifyListeners();
  }

  Future<void> _saveToPrefs() async {
    final prefs = await SharedPreferences.getInstance();
    final String encoded = jsonEncode(_cards.map((c) => c.toJson()).toList());
    await prefs.setString(_storageKey, encoded);
  }

  Future<void> addCard(
    String front,
    String back, {
    String example = '',
    String category = 'Загальне',
  }) async {
    final cleanCategory =
        category.trim().isEmpty ? 'Загальне' : category.trim();

    final newCard = Flashcard(
      id: DateTime.now().millisecondsSinceEpoch.toString(),
      front: front.trim(),
      back: back.trim(),
      example: example.trim(),
      category: cleanCategory,
    );
    _cards.insert(0, newCard);
    await _saveToPrefs();
    notifyListeners();
  }

  // Натиснули «Знаю» / «Запам'ятав»
  Future<void> markAsLearned(String id, bool learned) async {
    final index = _cards.indexWhere((c) => c.id == id);
    if (index != -1) {
      _cards[index].isLearned = learned;
      if (learned) {
        _cards[index].needsReview = false;
      } else {
        _cards[index].wasInReview = false;
      }
      await _saveToPrefs();
      notifyListeners();
    }
  }

  // Натиснули «Повторити»: фіксуємо, що картка потрапила в повторення
  Future<void> markForReview(String id) async {
    final index = _cards.indexWhere((c) => c.id == id);
    if (index != -1) {
      final card = _cards.removeAt(index);
      card.isLearned = false;
      card.needsReview = true;
      card.wasInReview = true;
      _cards.add(card);
      await _saveToPrefs();
      notifyListeners();
    }
  }

  Future<void> resetSelectedCategoryProgress() async {
    for (final card in _cards) {
      if (_selectedCategory == allCategories ||
          card.category == _selectedCategory) {
        card.isLearned = false;
        card.needsReview = false;
        card.wasInReview = false;
      }
    }
    _onlyReviewMode = false;
    await _saveToPrefs();
    notifyListeners();
  }

  Future<void> deleteCard(String id) async {
    _cards.removeWhere((c) => c.id == id);
    if (!_categoriesContain(_selectedCategory)) {
      _selectedCategory = allCategories;
    }
    await _saveToPrefs();
    notifyListeners();
  }

  bool _categoriesContain(String cat) {
    if (cat == allCategories) return true;
    return _cards.any((c) => c.category == cat);
  }

  Future<bool> fetchWordFromApi(
    String word, {
    String category = 'Спілкування',
  }) async {
    final cleanWord = word.trim().toLowerCase();
    if (cleanWord.isEmpty) return false;

    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final url = Uri.parse(
        'https://api.dictionaryapi.dev/api/v2/entries/en/$cleanWord',
      );
      final response = await http.get(url);

      if (response.statusCode == 200) {
        final List<dynamic> data = jsonDecode(response.body);
        final meanings = data[0]['meanings'] as List<dynamic>;
        final firstDef = meanings[0]['definitions'][0];

        final String definition = firstDef['definition'] ?? 'No definition';
        final String example = firstDef['example'] ?? '';

        await addCard(
          cleanWord[0].toUpperCase() + cleanWord.substring(1),
          definition,
          example: example,
          category: category,
        );
        _isLoading = false;
        notifyListeners();
        return true;
      } else {
        _errorMessage = 'Слово "$word" не знайдено у словнику';
        _isLoading = false;
        notifyListeners();
        return false;
      }
    } catch (e) {
      _errorMessage = 'Помилка мережі: перевір підключення до інтернету';
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }
}