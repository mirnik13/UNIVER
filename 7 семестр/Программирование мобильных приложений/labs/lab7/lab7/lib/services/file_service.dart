import 'dart:convert';
import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:path_provider/path_provider.dart';
import '../models/gadget.dart';

// --- ТРЕБОВАНИЕ 8: ИЗОЛЯТЫ ---
// Функции для изолята ДОЛЖНЫ быть вне классов (top-level)

// Тяжелая операция записи (сериализация + запись на диск)
Future<String> _isolateWriteToFile(Map<String, dynamic> args) async {
  final path = args['path'];
  final gadgetMap = args['gadget'];
  
  final file = File('$path/gadget_data.json');
  final jsonString = jsonEncode(gadgetMap);
  await file.writeAsString(jsonString);
  
  return file.path; // Возвращаем путь сохраненного файла
}

// Тяжелая операция чтения
Future<Gadget> _isolateReadFromFile(String filePath) async {
  final file = File(filePath);
  if (!await file.exists()) throw Exception("Файл не найден");
  
  final jsonString = await file.readAsString();
  final map = jsonDecode(jsonString);
  return Gadget.fromMap(map);
}

class FileService {
  
  // --- ТРЕБОВАНИЕ 7: ОБРАБОТКА ОШИБОК ПЛАТФОРМ ---
  Future<String> getDirectoryPath(String dirType) async {
    Directory? dir;
    
    // Проверка платформы: iOS не поддерживает External хранилища
    bool isIOS = Platform.isIOS;

    switch (dirType) {
      case 'Temporary':
        dir = await getTemporaryDirectory();
        break;
      case 'Application Support':
        dir = await getApplicationSupportDirectory();
        break;
      case 'Application Library': // Только iOS
        if (Platform.isAndroid) throw UnsupportedError("Application Library не поддерживается на Android");
        dir = await getLibraryDirectory();
        break;
      case 'Application Documents':
        dir = await getApplicationDocumentsDirectory();
        break;
      case 'Application Cache':
        // getApplicationCacheDirectory() появилась недавно, если ее нет, используем Temporary
        dir = await getTemporaryDirectory(); 
        break;
      case 'External Storage':
        if (isIOS) throw UnsupportedError("External Storage не поддерживается на iOS (только Android).");
        dir = await getExternalStorageDirectory();
        break;
      case 'External Cache Directories':
        if (isIOS) throw UnsupportedError("External Cache Directories не поддерживается на iOS.");
        final dirs = await getExternalCacheDirectories();
        dir = dirs?.first;
        break;
      case 'External Storage Directories':
        if (isIOS) throw UnsupportedError("External Storage Directories не поддерживается на iOS.");
        final dirs = await getExternalStorageDirectories();
        dir = dirs?.first;
        break;
      case 'Downloads':
        dir = await getDownloadsDirectory();
        break;
      default:
        throw Exception("Неизвестный тип директории");
    }

    if (dir == null) throw Exception("Не удалось получить доступ к $dirType");
    return dir.path;
  }

  // Публичные методы, вызывающие функцию compute (изоляты)
  Future<String> saveGadgetToFile(Gadget gadget, String dirType) async {
    final dirPath = await getDirectoryPath(dirType);
    
    // Вызов Изолята
    final savedPath = await compute(_isolateWriteToFile, {
      'path': dirPath,
      'gadget': gadget.toMap(),
    });
    return savedPath;
  }

  Future<Gadget> readGadgetFromFile(String filePath) async {
    // Вызов Изолята
    return await compute(_isolateReadFromFile, filePath);
  }
}