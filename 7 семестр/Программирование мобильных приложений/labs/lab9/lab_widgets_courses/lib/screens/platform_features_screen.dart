import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';
import 'courses_screen.dart';

class PlatformFeaturesScreen extends StatefulWidget {
  const PlatformFeaturesScreen({super.key});

  @override
  State<PlatformFeaturesScreen> createState() => _PlatformFeaturesScreenState();
}

class _PlatformFeaturesScreenState extends State<PlatformFeaturesScreen> {
  // Каналы взаимодействия с Android
  static const _deviceChannel = MethodChannel('com.example.lab6/device');
  static const _alarmChannel = MethodChannel('com.example.lab6/alarm');
  static const _batteryChannel = MethodChannel('samples.flutter.dev/battery');

  String _chargingStatus = 'Нажмите «Проверить»';
  String _batteryLevel = 'Нажмите «Запросить»';
  File? _capturedImage;

  final _hourController = TextEditingController(text: '8');
  final _minuteController = TextEditingController(text: '30');
  final _alarmLabelController = TextEditingController(text: 'Пара по мобилкам');

  @override
  void dispose() {
    _hourController.dispose();
    _minuteController.dispose();
    _alarmLabelController.dispose();
    super.dispose();
  }

  // 1. ВАРИАНТ 11 (Пункт 5): Проверка зарядки
  Future<void> _checkIsCharging() async {
    try {
      final bool isCharging = await _deviceChannel.invokeMethod('isCharging');
      if (!mounted) return;
      setState(() {
        _chargingStatus =
            isCharging ? 'Устройство заряжается ⚡' : 'Работает от батареи 🔋';
      });
    } on PlatformException catch (e) {
      if (!mounted) return;
      setState(() => _chargingStatus = 'Ошибка: ${e.message}');
    }
  }

  // 2. ВАРИАНТ 11 (Пункт 6): Запуск системного будильника
  Future<void> _launchAlarm() async {
    final int hour = int.tryParse(_hourController.text) ?? 8;
    final int minutes = int.tryParse(_minuteController.text) ?? 0;
    final String label = _alarmLabelController.text;

    try {
      await _alarmChannel.invokeMethod('setAlarm', {
        'hour': hour,
        'minutes': minutes,
        'message': label,
      });
    } on PlatformException catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Ошибка: ${e.message}')),
      );
    }
  }

  // 3. ПУНКТ 7: Получение уровня батареи
  Future<void> _getBatteryLevel() async {
    try {
      final int level = await _batteryChannel.invokeMethod('getBatteryLevel');
      if (!mounted) return;
      setState(() => _batteryLevel = '$level%');
    } on PlatformException catch (e) {
      if (!mounted) return;
      setState(() => _batteryLevel = 'Ошибка: ${e.message}');
    }
  }

  // 4. ПУНКТ 8: Снимок с камеры
  Future<void> _takePhoto() async {
    final picker = ImagePicker();
    final XFile? photo = await picker.pickImage(source: ImageSource.camera);
    if (photo != null && mounted) {
      setState(() {
        _capturedImage = File(photo.path);
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF7F8FA),
      appBar: AppBar(
        title: const Text('Method Channels (Вар. 11)',
            style: TextStyle(color: Colors.black, fontWeight: FontWeight.bold)),
        centerTitle: true,
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.black),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Блок 1: Статус зарядки
          _buildCard(
            title: '5. Статус зарядки (Вариант 11)',
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                    child: Text(_chargingStatus,
                        style: const TextStyle(fontWeight: FontWeight.bold))),
                ElevatedButton(
                    onPressed: _checkIsCharging,
                    child: const Text('Проверить')),
              ],
            ),
          ),
          const SizedBox(height: 14),

          // Блок 2: Будильник
          _buildCard(
            title: '6. Установка будильника (Вариант 11)',
            child: Column(
              children: [
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _hourController,
                        decoration:
                            const InputDecoration(labelText: 'Часы (0-23)'),
                        keyboardType: TextInputType.number,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: TextField(
                        controller: _minuteController,
                        decoration:
                            const InputDecoration(labelText: 'Минуты (0-59)'),
                        keyboardType: TextInputType.number,
                      ),
                    ),
                  ],
                ),
                TextField(
                  controller: _alarmLabelController,
                  decoration: const InputDecoration(labelText: 'Название'),
                ),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: _launchAlarm,
                    icon: const Icon(Icons.alarm),
                    label: const Text('Поставить будильник'),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),

          // Блок 3: Заряд батареи
          _buildCard(
            title: '7. Уровень батареи',
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('Заряд: $_batteryLevel',
                    style: const TextStyle(fontWeight: FontWeight.bold)),
                ElevatedButton(
                    onPressed: _getBatteryLevel,
                    child: const Text('Запросить')),
              ],
            ),
          ),
          const SizedBox(height: 14),

          // Блок 4: Камера
          _buildCard(
            title: '8. Снимок с камеры',
            child: Column(
              children: [
                if (_capturedImage != null)
                  ClipRRect(
                    borderRadius: BorderRadius.circular(12),
                    child: Image.file(_capturedImage!,
                        height: 160, width: double.infinity, fit: BoxFit.cover),
                  )
                else
                  Container(
                    height: 90,
                    decoration: BoxDecoration(
                        color: Colors.grey.shade200,
                        borderRadius: BorderRadius.circular(12)),
                    alignment: Alignment.center,
                    child: const Text('Нет снимка'),
                  ),
                const SizedBox(height: 10),
                ElevatedButton.icon(
                  onPressed: _takePhoto,
                  icon: const Icon(Icons.camera_alt),
                  label: const Text('Сделать снимок'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),

          // Метод навигации №3: pushReplacement
          OutlinedButton(
            onPressed: () {
              Navigator.pushReplacement(
                context,
                MaterialPageRoute(builder: (context) => const CoursesScreen()),
              );
            },
            child:
                const Text('Метод №3: pushReplacement (перезапустить каталог)'),
          ),
        ],
      ),
    );
  }

  Widget _buildCard({required String title, required Widget child}) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
          color: Colors.white, borderRadius: BorderRadius.circular(16)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title,
              style:
                  const TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
          const SizedBox(height: 12),
          child,
        ],
      ),
    );
  }
}
