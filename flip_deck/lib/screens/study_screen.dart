import 'dart:math';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/flashcard.dart';
import '../providers/deck_provider.dart';

class StudyScreen extends StatefulWidget {
  const StudyScreen({super.key});

  @override
  State<StudyScreen> createState() => _StudyScreenState();
}

class _StudyScreenState extends State<StudyScreen> {
  bool _isFlipped = false;

  void _flipCard() {
    setState(() {
      _isFlipped = !_isFlipped;
    });
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<DeckProvider>();
    final categories = provider.categories;
    final studyList = provider.cardsToStudy;
    final totalInCategory = provider.filteredCards.length;
    final learnedInCategory = provider.learnedInSelectedCount;
    final mainQueueCount = provider.newCardsToStudy.length;
    final reviewCount = provider.reviewInSelectedCount;
    final isReviewMode = provider.onlyReviewMode;

    // Розрахунок шкали окремо для вивчення і окремо лише для карток повторення
    final int progressCurrent = isReviewMode
        ? provider.completedReviewInSelectedCount
        : learnedInCategory;
    final int progressTotal = isReviewMode
        ? provider.totalReviewSessionCount
        : totalInCategory;
    final double progressValue =
        progressTotal == 0 ? 0.0 : progressCurrent / progressTotal;

    return Scaffold(
      appBar: AppBar(
        title: const Text('FlipDeck • Навчання'),
        centerTitle: true,
        actions: [
          if (learnedInCategory > 0 || reviewCount > 0)
            IconButton(
              tooltip: 'Скинути прогрес теми',
              icon: const Icon(Icons.refresh),
              onPressed: () {
                setState(() => _isFlipped = false);
                provider.resetSelectedCategoryProgress();
              },
            ),
        ],
      ),
      body: Column(
        children: [
          // 1. Горизонтальний вибір категорії
          SizedBox(
            height: 48,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              itemCount: categories.length,
              separatorBuilder: (_, __) => const SizedBox(width: 8),
              itemBuilder: (context, index) {
                final category = categories[index];
                final isSelected = provider.selectedCategory == category;
                return ChoiceChip(
                  label: Text(category),
                  selected: isSelected,
                  onSelected: (_) {
                    setState(() => _isFlipped = false);
                    provider.selectCategory(category);
                  },
                );
              },
            ),
          ),

          // 2. Перемикач між основним вивченням та вкладкою "Повторення"
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
            child: Row(
              children: [
                Expanded(
                  child: ChoiceChip(
                    label: Center(child: Text('Вивчення ($mainQueueCount)')),
                    selected: !isReviewMode,
                    onSelected: (_) {
                      setState(() => _isFlipped = false);
                      provider.setOnlyReviewMode(false);
                    },
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: ChoiceChip(
                    avatar: const Icon(
                      Icons.replay,
                      size: 16,
                      color: Colors.orange,
                    ),
                    label: Center(child: Text('Повторення ($reviewCount)')),
                    selected: isReviewMode,
                    onSelected: (_) {
                      setState(() => _isFlipped = false);
                      provider.setOnlyReviewMode(true);
                    },
                  ),
                ),
              ],
            ),
          ),

          // 3. Шкала прогресу (адаптується під активну вкладку)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      isReviewMode
                          ? 'Повторено: $progressCurrent з $progressTotal'
                          : 'Вивчено: $progressCurrent з $progressTotal',
                      style: Theme.of(context).textTheme.bodyMedium,
                    ),
                    Text(
                      '${(progressValue * 100).round()}%',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        color: isReviewMode
                            ? Colors.orange
                            : Theme.of(context).colorScheme.primary,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                LinearProgressIndicator(
                  value: progressValue,
                  minHeight: 6,
                  color: isReviewMode ? Colors.orange : null,
                  borderRadius: BorderRadius.circular(8),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),

          // 4. Область картки або екран завершення
          Expanded(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
              child: totalInCategory == 0
                  ? const Center(
                      child: Text(
                        'У цій категорії ще немає карток.\nДодай їх у вкладці «Колода».',
                        textAlign: TextAlign.center,
                        style: TextStyle(fontSize: 16),
                      ),
                    )
                  : studyList.isEmpty
                      ? _buildCompletedState(
                          context,
                          provider,
                          mainQueueCount,
                          reviewCount,
                        )
                      : _buildFlashcardArea(
                          context,
                          provider,
                          studyList.first,
                          studyList.length,
                        ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCompletedState(
    BuildContext context,
    DeckProvider provider,
    int mainQueueCount,
    int reviewCount,
  ) {
    final isReviewTab = provider.onlyReviewMode;
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            isReviewTab && reviewCount == 0
                ? Icons.check_circle_outline_rounded
                : Icons.emoji_events_rounded,
            size: 76,
            color: isReviewTab
                ? Colors.orange
                : Theme.of(context).colorScheme.primary,
          ),
          const SizedBox(height: 16),
          Text(
            isReviewTab
                ? 'Усі слова повторено!'
                : reviewCount > 0
                    ? 'Основну чергу пройдено!'
                    : 'Тему «${provider.selectedCategory}» вивчено!',
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 21, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          Text(
            isReviewTab
                ? 'У стопці повторення більше немає карток.'
                : reviewCount > 0
                    ? 'Ти відклав $reviewCount карток на повторення. Перейдемо до них?'
                    : 'Ти пройшов усі картки у вибраній категорії.',
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 24),
          if (!isReviewTab && reviewCount > 0)
            FilledButton.icon(
              onPressed: () {
                setState(() => _isFlipped = false);
                provider.setOnlyReviewMode(true);
              },
              icon: const Icon(Icons.replay),
              label: Text('До повторення ($reviewCount)'),
            )
          else if (isReviewTab && mainQueueCount > 0)
            FilledButton.icon(
              onPressed: () {
                setState(() => _isFlipped = false);
                provider.setOnlyReviewMode(false);
              },
              icon: const Icon(Icons.style),
              label: Text('Повернутися до вивчення ($mainQueueCount)'),
            )
          else
            FilledButton.icon(
              onPressed: () {
                setState(() => _isFlipped = false);
                provider.resetSelectedCategoryProgress();
              },
              icon: const Icon(Icons.refresh),
              label: const Text('Пройти тему заново'),
            ),
        ],
      ),
    );
  }

  Widget _buildFlashcardArea(
    BuildContext context,
    DeckProvider provider,
    Flashcard currentCard,
    int remainingCount,
  ) {
    final isReviewMode = provider.onlyReviewMode;

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: Text(
            isReviewMode
                ? 'На повторенні залишилось: $remainingCount'
                : 'Залишилось у черзі: $remainingCount',
            style: TextStyle(
              fontSize: 13,
              color: Theme.of(context).colorScheme.onSurfaceVariant,
            ),
          ),
        ),
        Expanded(
          child: GestureDetector(
            onTap: _flipCard,
            child: AnimatedSwitcher(
              duration: const Duration(milliseconds: 350),
              transitionBuilder: (Widget child, Animation<double> animation) {
                final rotateAnim = Tween(begin: pi, end: 0.0).animate(animation);
                return AnimatedBuilder(
                  animation: rotateAnim,
                  child: child,
                  builder: (context, widget) {
                    final isUnder = (ValueKey(_isFlipped) != widget?.key);
                    var tilt = ((animation.value - 0.5).abs() - 0.5) * 0.003;
                    tilt *= isUnder ? -1.0 : 1.0;
                    final value = isUnder
                        ? min(rotateAnim.value, pi / 2)
                        : rotateAnim.value;
                    return Transform(
                      transform: Matrix4.rotationY(value)..setEntry(3, 0, tilt),
                      alignment: Alignment.center,
                      child: widget,
                    );
                  },
                );
              },
              child: _isFlipped
                  ? _buildCardSide(
                      key: ValueKey('back_${currentCard.id}'),
                      context: context,
                      card: currentCard,
                      label: 'ВІДПОВІДЬ / ПЕРЕКЛАД',
                      mainText: currentCard.back,
                      subText: currentCard.example.isNotEmpty
                          ? 'Приклад: "${currentCard.example}"'
                          : null,
                      isBack: true,
                    )
                  : _buildCardSide(
                      key: ValueKey('front_${currentCard.id}'),
                      context: context,
                      card: currentCard,
                      label: currentCard.category.toUpperCase(),
                      mainText: currentCard.front,
                      subText: 'Натисни на картку, щоб перевернути',
                      isBack: false,
                    ),
            ),
          ),
        ),
        const SizedBox(height: 16),

        // Кнопки оцінки залежно від активної вкладки
        Row(
          children: [
            Expanded(
              child: OutlinedButton.icon(
                style: OutlinedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 14),
                ),
                onPressed: () {
                  setState(() => _isFlipped = false);
                  provider.markForReview(currentCard.id);
                  ScaffoldMessenger.of(context).hideCurrentSnackBar();
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      content: Text(
                        isReviewMode
                            ? '«${currentCard.front}» залишено в кінці повторення'
                            : '«${currentCard.front}» відправлено у вкладку «Повторення»',
                      ),
                      duration: const Duration(milliseconds: 1400),
                    ),
                  );
                },
                icon: Icon(
                  isReviewMode ? Icons.refresh : Icons.replay,
                  color: Colors.orange,
                ),
                label: Text(isReviewMode ? 'Ще раз' : 'Повторити'),
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: FilledButton.icon(
                style: FilledButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  backgroundColor: isReviewMode ? Colors.green.shade700 : null,
                ),
                onPressed: () {
                  setState(() => _isFlipped = false);
                  provider.markAsLearned(currentCard.id, true);
                },
                icon: Icon(isReviewMode ? Icons.done_all : Icons.check),
                label: Text(isReviewMode ? 'Запам’ятав' : 'Знаю'),
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildCardSide({
    required Key key,
    required BuildContext context,
    required Flashcard card,
    required String label,
    required String mainText,
    String? subText,
    required bool isBack,
  }) {
    final colorScheme = Theme.of(context).colorScheme;
    return Card(
      key: key,
      elevation: 4,
      color: isBack
          ? colorScheme.secondaryContainer
          : colorScheme.surfaceContainerHighest,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            Wrap(
              spacing: 8,
              runSpacing: 4,
              alignment: WrapAlignment.center,
              children: [
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: colorScheme.primary.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    label,
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                      color: colorScheme.primary,
                    ),
                  ),
                ),
                if (card.needsReview)
                  Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    decoration: BoxDecoration(
                      color: Colors.orange.withValues(alpha: 0.18),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: const Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(Icons.replay, size: 14, color: Colors.orange),
                        SizedBox(width: 4),
                        Text(
                          'НА ПОВТОРЕННІ',
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.bold,
                            color: Colors.orange,
                          ),
                        ),
                      ],
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 12),
            Expanded(
              child: Center(
                child: SingleChildScrollView(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        mainText,
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          fontSize: isBack ? 19 : 28,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      if (subText != null) ...[
                        const SizedBox(height: 14),
                        Text(
                          subText,
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            fontSize: 14,
                            fontStyle:
                                isBack ? FontStyle.italic : FontStyle.normal,
                            color: colorScheme.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
            ),
            const SizedBox(height: 8),
            Icon(
              Icons.touch_app_outlined,
              size: 22,
              color: colorScheme.onSurfaceVariant.withValues(alpha: 0.6),
            ),
          ],
        ),
      ),
    );
  }
}