import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';
import '../models/gadget.dart';

class DatabaseHelper {
  static final DatabaseHelper instance = DatabaseHelper._init();
  static Database? _database;

  DatabaseHelper._init();

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDB('gadgets.db');
    return _database!;
  }

  Future<Database> _initDB(String filePath) async {
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, filePath);

    return await openDatabase(path, version: 1, onCreate: _createDB);
  }

  Future _createDB(Database db, int version) async {
    // Создаем таблицу
    await db.execute('''
      CREATE TABLE gadgets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        brand TEXT NOT NULL,
        model TEXT NOT NULL,
        price REAL NOT NULL,
        type TEXT NOT NULL
      )
    ''');
  }

  // --- ТРЕБОВАНИЕ 3: CRUD ОПЕРАЦИИ ---

  Future<int> insertGadget(Gadget gadget) async {
    final db = await instance.database;
    return await db.insert('gadgets', gadget.toMap());
  }

  Future<int> updateGadget(Gadget gadget) async {
    final db = await instance.database;
    return db.update('gadgets', gadget.toMap(), where: 'id = ?', whereArgs: [gadget.id]);
  }

  Future<int> deleteGadget(int id) async {
    final db = await instance.database;
    return await db.delete('gadgets', where: 'id = ?', whereArgs: [id]);
  }

  // --- ТРЕБОВАНИЕ 5: СОРТИРОВКА И ПОИСК ---
  // orderBy может быть 'brand ASC', 'price DESC' и т.д.
  Future<List<Gadget>> getGadgets({String searchQuery = '', String orderBy = 'brand ASC'}) async {
    final db = await instance.database;
    
    // Если есть запрос, ищем по бренду или модели
    String? whereString;
    List<dynamic>? whereArgs;
    
    if (searchQuery.isNotEmpty) {
      whereString = 'brand LIKE ? OR model LIKE ?';
      whereArgs = ['%$searchQuery%', '%$searchQuery%'];
    }

    final result = await db.query(
      'gadgets',
      where: whereString,
      whereArgs: whereArgs,
      orderBy: orderBy, // Применяем сортировку
    );

    return result.map((json) => Gadget.fromMap(json)).toList();
  }
}