import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../state/favorites_state.dart';
import '../models/course.dart';
import 'details_screen.dart';
import 'platform_features_screen.dart';

class CoursesScreen extends StatefulWidget {
  const CoursesScreen({super.key});

  @override
  State<CoursesScreen> createState() => _CoursesScreenState();
}

class _CoursesScreenState extends State<CoursesScreen> {
  // ПУНКТ 1 и ПУНКТ 3: Переход на экран деталей + ожидание возврата результата
  Future<void> _openCourseDetails(Course course) async {
    // Метод навигации №1: Navigator.push с передачей объекта в конструктор
    final result = await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => DetailsScreen(course: course),
      ),
    );

    // ПУНКТ 3: Если из pop пришли данные — показываем SnackBar внизу экрана
    if (result != null && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(result.toString()),
          backgroundColor: const Color(0xFF6C4CE6),
          duration: const Duration(seconds: 3),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF7F8FA),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        centerTitle: true,
        leading: Padding(
          padding: const EdgeInsets.all(8.0),
          child: Container(
            decoration: BoxDecoration(
                color: Colors.white, borderRadius: BorderRadius.circular(10)),
            child: const Icon(Icons.arrow_back_ios_new,
                size: 16, color: Colors.black),
          ),
        ),
        title: const Text('Courses',
            style: TextStyle(color: Colors.black, fontWeight: FontWeight.bold)),
        actions: [
          // Кнопка перехода на экран Method Channels
          IconButton(
            icon: const Icon(Icons.settings_cell, color: Colors.black),
            tooltip: 'Method Channels',
            onPressed: () {
              Navigator.push(
                context,
                MaterialPageRoute(
                    builder: (context) => const PlatformFeaturesScreen()),
              );
            },
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Отдельная ветка дерева наблюдает изменения из экрана деталей.
            const FavoritesSummary(),
            const SizedBox(height: 16),
            // Поисковая строка
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12),
              decoration: BoxDecoration(
                  color: Colors.white, borderRadius: BorderRadius.circular(16)),
              child: const Row(
                children: [
                  Icon(Icons.search, color: Colors.grey),
                  SizedBox(width: 8),
                  Expanded(
                    child: TextField(
                      decoration: InputDecoration(
                          hintText: 'Search...', border: InputBorder.none),
                    ),
                  ),
                  Icon(Icons.tune, color: Colors.black),
                ],
              ),
            ),
            const SizedBox(height: 20),

            // ПУНКТ 4: ДЕМОНСТРАЦИЯ ВИДЖЕТА PAGEVIEW
            const Text('Featured (Виджет PageView)',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            SizedBox(
              height: 160,
              child: PageView.builder(
                itemCount: demoCourses.length,
                controller: PageController(viewportFraction: 0.9),
                itemBuilder: (context, index) {
                  final course = demoCourses[index];
                  return GestureDetector(
                    onTap: () => _openCourseDetails(course),
                    child: Container(
                      margin: const EdgeInsets.symmetric(horizontal: 6),
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(16),
                        image: DecorationImage(
                            image: NetworkImage(course.imageUrl),
                            fit: BoxFit.cover),
                      ),
                      child: Container(
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(16),
                          gradient: LinearGradient(
                            begin: Alignment.topCenter,
                            end: Alignment.bottomCenter,
                            colors: [
                              Colors.transparent,
                              Colors.black.withOpacity(0.7)
                            ],
                          ),
                        ),
                        padding: const EdgeInsets.all(14),
                        alignment: Alignment.bottomLeft,
                        child: Text(
                          'Баннер: ${course.title}',
                          style: const TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.bold,
                              fontSize: 16),
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 20),

            // Секция популярных курсов (ПУНКТ 1: 3 разных перехода)
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: const [
                Text('Popular Right Now (Кликните любой)',
                    style:
                        TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                Text('Show more',
                    style: TextStyle(color: Colors.grey, fontSize: 13)),
              ],
            ),
            const SizedBox(height: 12),

            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: demoCourses.map((course) {
                  return Padding(
                    padding: const EdgeInsets.only(right: 12),
                    child: GestureDetector(
                      onTap: () => _openCourseDetails(course),
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(16),
                        child: Container(
                          width: 170,
                          height: 155,
                          decoration: BoxDecoration(
                            image: DecorationImage(
                                image: NetworkImage(course.imageUrl),
                                fit: BoxFit.cover),
                          ),
                          child: Stack(
                            children: [
                              Positioned(
                                top: 8,
                                right: 8,
                                child: Container(
                                  padding: const EdgeInsets.symmetric(
                                      horizontal: 8, vertical: 4),
                                  decoration: BoxDecoration(
                                      color: Colors.white,
                                      borderRadius: BorderRadius.circular(8)),
                                  child: Text(course.price,
                                      style: const TextStyle(
                                          fontWeight: FontWeight.bold,
                                          fontSize: 12)),
                                ),
                              ),
                              Positioned(
                                bottom: 12,
                                left: 12,
                                right: 12,
                                child: Text(
                                  course.title,
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontWeight: FontWeight.bold,
                                    shadows: [
                                      Shadow(blurRadius: 4, color: Colors.black)
                                    ],
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  );
                }).toList(),
              ),
            ),
            const SizedBox(height: 80),
          ],
        ),
      ),
      bottomNavigationBar: Container(
        margin: const EdgeInsets.all(12),
        padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 10),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(30),
          boxShadow: [
            BoxShadow(color: Colors.black.withOpacity(0.05), blurRadius: 10)
          ],
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: [
            const Icon(Icons.home_outlined),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              decoration: BoxDecoration(
                  color: Colors.black, borderRadius: BorderRadius.circular(20)),
              child: const Row(
                children: [
                  Icon(Icons.school, color: Colors.white, size: 18),
                  SizedBox(width: 6),
                  Text('Courses', style: TextStyle(color: Colors.white)),
                ],
              ),
            ),
            const Icon(Icons.card_giftcard),
            const Icon(Icons.videocam_outlined),
            const Icon(Icons.person_outline),
          ],
        ),
      ),
    );
  }
}

/// Сводка не получает данные от экрана деталей через конструктор.
class FavoritesSummary extends StatelessWidget {
  const FavoritesSummary({super.key});

  @override
  Widget build(BuildContext context) {
    final count = context.select<FavoritesState, int>((state) => state.count);
    return Text('Избранные курсы: $count',
        key: const Key('favorites_count'),
        style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold));
  }
}
