import 'package:flutter/foundation.dart';

/// Общее состояние избранных курсов на время работы приложения.
class FavoritesState extends ChangeNotifier {
  final Set<String> _titles = {};

  int get count => _titles.length;
  bool contains(String title) => _titles.contains(title);

  void toggle(String title) {
    if (!_titles.remove(title)) {
      _titles.add(title);
    }
    notifyListeners();
  }
}
