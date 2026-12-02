import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/flashcard.dart';
import '../providers/deck_provider.dart';

class DeckScreen extends StatefulWidget {
  const DeckScreen({super.key});

  @override
  State<DeckScreen> createState() => _DeckScreenState();
}

class _DeckScreenState extends State<DeckScreen> {
  bool _showOnlyNeedsReview = false;

  void _showAddManualDialog(BuildContext context, DeckProvider provider) {
    final frontController = TextEditingController();
    final backController = TextEditingController();
    final exampleController = TextEditingController();
    final categoryController = TextEditingController(
      text: provider.selectedCategory == DeckProvider.allCategories
          ? 'Загальне'
          : provider.selectedCategory,
    );

    final existingCategories = provider.categories
        .where((c) => c != DeckProvider.allCategories)
        .toList();

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Нова картка'),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              TextField(
                controller: categoryController,
                decoration: const InputDecoration(
                  labelText: 'Категорія / Тема',
                  border: OutlineInputBorder(),
                ),
              ),
              if (existingCategories.isNotEmpty) ...[
                const SizedBox(height: 8),
                Wrap(
                  spacing: 6,
                  children: existingCategories
                      .map(
                        (cat) => ActionChip(
                          label: Text(cat, style: const TextStyle(fontSize: 12)),
                          onPressed: () {
                            categoryController.text = cat;
                          },
                        ),
                      )
                      .toList(),
                ),
              ],
              const SizedBox(height: 12),
              TextField(
                controller: frontController,
                decoration: const InputDecoration(
                  labelText: 'Слово або термін *',
                  border: OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: backController,
                decoration: const InputDecoration(
                  labelText: 'Переклад або визначення *',
                  border: OutlineInputBorder(),
                ),
                maxLines: 2,
              ),
              const SizedBox(height: 12),
              TextField(
                controller: exampleController,
                decoration: const InputDecoration(
                  labelText: 'Приклад (необов’язково)',
                  border: OutlineInputBorder(),
                ),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Скасувати'),
          ),
          FilledButton(
            onPressed: () {
              if (frontController.text.trim().isNotEmpty &&
                  backController.text.trim().isNotEmpty) {
                provider.addCard(
                  frontController.text,
                  backController.text,
                  example: exampleController.text,
                  category: categoryController.text,
                );
                Navigator.pop(ctx);
              }
            },
            child: const Text('Додати'),
          ),
        ],
      ),
    );
  }

  void _showFetchApiDialog(BuildContext context, DeckProvider provider) {
    final wordController = TextEditingController();
    final categoryController = TextEditingController(
      text: provider.selectedCategory == DeckProvider.allCategories
          ? 'Загальне'
          : provider.selectedCategory,
    );

    showDialog(
      context: context,
      builder: (ctx) => Consumer<DeckProvider>(
        builder: (context, prov, _) => AlertDialog(
          title: const Text('Імпорт зі словника API'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Введи англійське слово — додаток завантажить значення та приклад.',
                  style: TextStyle(fontSize: 13),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: categoryController,
                  enabled: !prov.isLoading,
                  decoration: const InputDecoration(
                    labelText: 'Категорія для збереження',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: wordController,
                  enabled: !prov.isLoading,
                  decoration: const InputDecoration(
                    labelText: 'Англійське слово (напр. cache)',
                    border: OutlineInputBorder(),
                  ),
                ),
                if (prov.isLoading) ...[
                  const SizedBox(height: 16),
                  const Center(child: CircularProgressIndicator()),
                ],
                if (prov.errorMessage != null) ...[
                  const SizedBox(height: 12),
                  Text(
                    prov.errorMessage!,
                    style: const TextStyle(color: Colors.red, fontSize: 13),
                  ),
                ],
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: prov.isLoading ? null : () => Navigator.pop(ctx),
              child: const Text('Закрити'),
            ),
            FilledButton.icon(
              onPressed: prov.isLoading
                  ? null
                  : () async {
                      final success = await prov.fetchWordFromApi(
                        wordController.text,
                        category: categoryController.text,
                      );
                      if (success && ctx.mounted) {
                        Navigator.pop(ctx);
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text('Картку успішно завантажено з API!'),
                          ),
                        );
                      }
                    },
              icon: const Icon(Icons.cloud_download),
              label: const Text('Завантажити'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStatusBadge(Flashcard card) {
    if (card.isLearned) {
      return const Text(
        'Вивчено',
        style: TextStyle(
          fontSize: 11,
          color: Colors.green,
          fontWeight: FontWeight.w600,
        ),
      );
    }
    if (card.needsReview) {
      return const Text(
        'На повторенні',
        style: TextStyle(
          fontSize: 11,
          color: Colors.orange,
          fontWeight: FontWeight.w600,
        ),
      );
    }
    return const Text(
      'Нова',
      style: TextStyle(fontSize: 11, color: Colors.grey),
    );
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<DeckProvider>();
    final categories = provider.categories;
    final baseList = provider.filteredCards;
    final visibleCards = _showOnlyNeedsReview
        ? baseList.where((c) => c.needsReview && !c.isLearned).toList()
        : baseList;

    return Scaffold(
      appBar: AppBar(
        title: Text(
          _showOnlyNeedsReview
              ? 'На повторенні (${visibleCards.length})'
              : 'Колода (${visibleCards.length})',
        ),
        centerTitle: true,
        actions: [
          IconButton(
            tooltip: 'Фільтр: лише на повторенні',
            icon: Icon(
              _showOnlyNeedsReview ? Icons.replay_circle_filled : Icons.replay,
              color: _showOnlyNeedsReview ? Colors.orange : null,
            ),
            onPressed: () {
              setState(() {
                _showOnlyNeedsReview = !_showOnlyNeedsReview;
              });
            },
          ),
          IconButton(
            tooltip: 'Завантажити слово з API',
            icon: const Icon(Icons.cloud_download_outlined),
            onPressed: () => _showFetchApiDialog(context, provider),
          ),
        ],
      ),
      body: Column(
        children: [
          // Фільтр за категоріями
          SizedBox(
            height: 48,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              itemCount: categories.length,
              separatorBuilder: (_, __) => const SizedBox(width: 8),
              itemBuilder: (context, index) {
                final category = categories[index];
                return ChoiceChip(
                  label: Text(category),
                  selected: provider.selectedCategory == category,
                  onSelected: (_) => provider.selectCategory(category),
                );
              },
            ),
          ),
          const SizedBox(height: 8),

          // Список карток
          Expanded(
            child: visibleCards.isEmpty
                ? Center(
                    child: Text(
                      _showOnlyNeedsReview
                          ? 'Немає карток зі статусом «На повторенні»'
                          : 'Натисни + внизу, щоб створити картку',
                    ),
                  )
                : ListView.separated(
                    padding: const EdgeInsets.fromLTRB(16, 4, 16, 88),
                    itemCount: visibleCards.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 8),
                    itemBuilder: (context, index) {
                      final card = visibleCards[index];
                      return Card(
                        child: ListTile(
                          contentPadding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 4,
                          ),
                          leading: IconButton(
                            icon: Icon(
                              card.isLearned
                                  ? Icons.check_circle
                                  : card.needsReview
                                      ? Icons.replay_circle_filled
                                      : Icons.radio_button_unchecked,
                              color: card.isLearned
                                  ? Colors.green
                                  : card.needsReview
                                      ? Colors.orange
                                      : Colors.grey,
                            ),
                            onPressed: () => provider.markAsLearned(
                              card.id,
                              !card.isLearned,
                            ),
                          ),
                          title: Text(
                            card.front,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          subtitle: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const SizedBox(height: 2),
                              Text(
                                card.back,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                              ),
                              const SizedBox(height: 6),
                              Row(
                                children: [
                                  Flexible(
                                    child: Text(
                                      card.category,
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: TextStyle(
                                        fontSize: 11,
                                        color: Theme.of(context)
                                            .colorScheme
                                            .primary,
                                      ),
                                    ),
                                  ),
                                  const Text(
                                    ' • ',
                                    style: TextStyle(
                                      fontSize: 11,
                                      color: Colors.grey,
                                    ),
                                  ),
                                  _buildStatusBadge(card),
                                ],
                              ),
                            ],
                          ),
                          trailing: IconButton(
                            icon: const Icon(
                              Icons.delete_outline,
                              color: Colors.red,
                            ),
                            onPressed: () => provider.deleteCard(card.id),
                          ),
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showAddManualDialog(context, provider),
        icon: const Icon(Icons.add),
        label: const Text('Додати картку'),
      ),
    );
  }
}