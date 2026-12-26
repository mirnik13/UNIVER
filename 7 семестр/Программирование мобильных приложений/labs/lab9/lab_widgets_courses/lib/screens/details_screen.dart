import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../state/favorites_state.dart';
import '../models/course.dart';

class DetailsScreen extends StatelessWidget {
  final Course course;

  const DetailsScreen({super.key, required this.course});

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
          child: GestureDetector(
            // Метод навигации №2: pop (простой возврат назад)
            onTap: () => Navigator.pop(context),
            child: Container(
              decoration: BoxDecoration(
                  color: Colors.white, borderRadius: BorderRadius.circular(10)),
              child: const Icon(Icons.arrow_back_ios_new,
                  size: 16, color: Colors.black),
            ),
          ),
        ),
        title: const Text('Course Details',
            style: TextStyle(color: Colors.black, fontWeight: FontWeight.bold)),
        actions: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
                color: Colors.white, borderRadius: BorderRadius.circular(10)),
            child:
                const Icon(Icons.share_outlined, color: Colors.black, size: 18),
          ),
          const SizedBox(width: 8),
          Consumer<FavoritesState>(
            builder: (context, favorites, child) {
              final selected = favorites.contains(course.title);
              return IconButton(
                key: const Key('toggle_favorite'),
                tooltip: selected ? 'Удалить из избранного' : 'В избранное',
                icon: Icon(selected ? Icons.bookmark : Icons.bookmark_border,
                    color: Colors.black),
                onPressed: () =>
                    context.read<FavoritesState>().toggle(course.title),
              );
            },
          ),
          const SizedBox(width: 16),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Фотография выбранного курса
            ClipRRect(
              borderRadius: BorderRadius.circular(20),
              child: Stack(
                children: [
                  Image.network(course.imageUrl,
                      height: 200, width: double.infinity, fit: BoxFit.cover),
                  Positioned(
                    bottom: 12,
                    right: 12,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: Colors.black.withOpacity(0.6),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.star, color: Colors.amber, size: 14),
                          const SizedBox(width: 4),
                          Text(course.rating,
                              style: const TextStyle(
                                  color: Colors.white, fontSize: 12)),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Название курса из модели
            Text(course.title,
                style:
                    const TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
            const SizedBox(height: 6),

            // Цена и скидка
            Row(
              children: [
                Text(course.price,
                    style: const TextStyle(
                        fontSize: 20, fontWeight: FontWeight.bold)),
                const SizedBox(width: 8),
                Text(course.discount,
                    style: const TextStyle(color: Colors.grey, fontSize: 13)),
              ],
            ),
            const SizedBox(height: 16),

            // Плашки с инфой
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                _buildBadge(Icons.access_time, 'Feb 10, 5:00 PM'),
                _buildBadge(Icons.calendar_today, '16 Day Left'),
                _buildBadge(Icons.people_outline, '59 Left'),
                _buildBadge(Icons.wifi_tethering, course.classesCount),
                _buildBadge(Icons.book_outlined, course.projectsCount),
              ],
            ),
            const SizedBox(height: 20),

            const Text('About the Course',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            Text(course.description,
                style: const TextStyle(color: Colors.grey, height: 1.4)),
            const SizedBox(height: 4),
            const Text('Show More...',
                style: TextStyle(fontWeight: FontWeight.bold)),
            const SizedBox(height: 16),

            Row(
              children: const [
                Icon(Icons.language, size: 28),
                SizedBox(width: 10),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('100% Online',
                        style: TextStyle(fontWeight: FontWeight.bold)),
                    Text('Self-paced learning',
                        style: TextStyle(color: Colors.grey, fontSize: 12)),
                  ],
                ),
              ],
            ),
          ],
        ),
      ),
      bottomNavigationBar: Container(
        padding: const EdgeInsets.all(16),
        color: Colors.white,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Courses Fee',
                    style: TextStyle(color: Colors.grey, fontSize: 16)),
                Text(course.price,
                    style: const TextStyle(
                        fontSize: 18, fontWeight: FontWeight.bold)),
              ],
            ),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              height: 48,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF6C4CE6),
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16)),
                ),
                // ПУНКТ 3: Возврат данных на предыдущий экран через pop
                onPressed: () {
                  Navigator.pop(context,
                      'Вы успешно записались на курс «${course.title}»!');
                },
                child: const Text('Enroll Now',
                    style: TextStyle(color: Colors.white, fontSize: 16)),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildBadge(IconData icon, String text) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
      decoration: BoxDecoration(
          color: Colors.white, borderRadius: BorderRadius.circular(10)),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 14),
          const SizedBox(width: 4),
          Text(text, style: const TextStyle(fontSize: 12)),
        ],
      ),
    );
  }
}
