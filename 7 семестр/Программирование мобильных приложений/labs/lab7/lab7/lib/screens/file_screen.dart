import 'package:flutter/material.dart';

import '../models/gadget.dart';
import '../services/file_service.dart';

class FileScreen extends StatefulWidget {
  final List<Gadget> gadgets;

  const FileScreen({Key? key, required this.gadgets}) : super(key: key);

  @override
  _FileScreenState createState() => _FileScreenState();
}

class _FileScreenState extends State<FileScreen> {
  final FileService _fileService = FileService();
  String _statusLog = "Готов к работе";
  Gadget? _readGadget;

  final List<String> _directories = [
    'Temporary',
    'Application Support',
    'Application Library',
    'Application Documents',
    'Application Cache',
    'External Storage',
    'External Cache Directories',
    'External Storage Directories',
    'Downloads',
  ];

  void _testFileOperation(String dirType) async {
    if (widget.gadgets.isEmpty) {
      _showSnack("БД пуста! Добавьте гаджет для тестирования", Colors.orange);
      return;
    }

    try {
      // Берем первый попавшийся гаджет для теста
      final gadgetToSave = widget.gadgets.first;

      // 1. Пытаемся записать (сработает ИЗОЛЯТ)
      final savedPath = await _fileService.saveGadgetToFile(
        gadgetToSave,
        dirType,
      );

      // 2. Пытаемся считать (сработает ИЗОЛЯТ)
      final readGadget = await _fileService.readGadgetFromFile(savedPath);

      setState(() {
        _statusLog = "УСПЕХ!\nПуть: $savedPath";
        _readGadget = readGadget;
      });
      _showSnack("Успешно записано и считано", Colors.green);
    } on UnsupportedError catch (e) {
      // ТРЕБОВАНИЕ 7: Ошибка неподдерживаемой платформы
      setState(() => _statusLog = "ОШИБКА ПЛАТФОРМЫ: ${e.message}");
      _showSnack(e.message ?? "Неизвестная ошибка", Colors.red);
    } catch (e) {
      setState(() => _statusLog = "ОШИБКА: $e");
      _showSnack("Произошла ошибка: $e", Colors.red);
    }
  }

  void _showSnack(String msg, Color color) {
    ScaffoldMessenger.of(context)
        .showSnackBar(SnackBar(content: Text(msg), backgroundColor: color));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text("Файловая система (Изоляты)")),
      body: Column(
        children: [
          // Отображение статуса и путей (ТРЕБОВАНИЕ 9)
          Container(
            padding: EdgeInsets.all(16),
            color: Colors.blue.withOpacity(0.1),
            width: double.infinity,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  "Статус / Путь к файлу:",
                  style: TextStyle(fontWeight: FontWeight.bold),
                ),
                Text(_statusLog, style: TextStyle(color: Colors.black87)),
                if (_readGadget != null) ...[
                  SizedBox(height: 10),
                  Text(
                    "Считанные данные:",
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      color: Colors.green,
                    ),
                  ),
                  Text(
                    "${_readGadget!.brand} ${_readGadget!.model} - \$${_readGadget!.price}",
                  ),
                ],
              ],
            ),
          ),
          Expanded(
            child: ListView.builder(
              itemCount: _directories.length,
              itemBuilder: (context, index) {
                final dir = _directories[index];
                return ListTile(
                  title: Text(dir),
                  trailing: ElevatedButton(
                    child: Text("Тест"),
                    onPressed: () => _testFileOperation(dir),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
