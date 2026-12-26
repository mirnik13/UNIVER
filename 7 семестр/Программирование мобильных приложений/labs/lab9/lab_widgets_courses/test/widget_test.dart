import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';
import 'package:lab_widgets_courses/screens/courses_screen.dart';
import 'package:lab_widgets_courses/state/favorites_state.dart';

void main() {
  testWidgets('Sibling branches share favorites and remove them',
      (tester) async {
    await tester.pumpWidget(ChangeNotifierProvider(
      create: (_) => FavoritesState(),
      child: MaterialApp(
          home: Scaffold(
              body: Column(children: [
        const FavoritesSummary(),
        Builder(
            builder: (context) => TextButton(
                  onPressed: () =>
                      context.read<FavoritesState>().toggle('Course'),
                  child: const Text('Toggle'),
                )),
      ]))),
    ));
    expect(find.text('Избранные курсы: 0'), findsOneWidget);
    await tester.tap(find.text('Toggle'));
    await tester.pump();
    expect(find.text('Избранные курсы: 1'), findsOneWidget);
    await tester.tap(find.text('Toggle'));
    await tester.pump();
    expect(find.text('Избранные курсы: 0'), findsOneWidget);
  });

  test('Different courses are counted independently', () {
    final favorites = FavoritesState();
    favorites.toggle('A');
    favorites.toggle('B');
    favorites.toggle('A');
    expect(favorites.count, 1);
    expect(favorites.contains('A'), isFalse);
    expect(favorites.contains('B'), isTrue);
    favorites.dispose();
  });
}
