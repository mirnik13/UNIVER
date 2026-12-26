import 'package:flutter/material.dart';

import '../models/gadget.dart';
import '../database/database.dart';
import 'edit_screen.dart';
import 'file_screen.dart';

class HomeScreen extends StatefulWidget {
  @override
  _HomeScreenState createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  List<Gadget> _gadgets = [];
  String _searchQuery = '';
  String _orderBy = 'brand ASC'; // По умолчанию

  @override
  void initState() {
    super.initState();
    _refreshList();
  }

  void _refreshList() async {
    final data = await DatabaseHelper.instance.getGadgets(
      searchQuery: _searchQuery,
      orderBy: _orderBy,
    );
    setState(() => _gadgets = data);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: TextField(
          decoration: InputDecoration(
            hintText: 'Поиск...',
            border: InputBorder.none,
          ),
          onChanged: (value) {
            _searchQuery = value;
            _refreshList();
          },
        ),
        actions: [
          // Кнопка для перехода на экран работы с файлами
          IconButton(
            icon: Icon(Icons.folder),
            onPressed: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => FileScreen(gadgets: _gadgets)),
            ),
          ),
          // Выпадающий список для сортировки
          PopupMenuButton<String>(
            onSelected: (value) {
              _orderBy = value;
              _refreshList();
            },
            itemBuilder: (context) => [
              PopupMenuItem(value: 'price ASC', child: Text('Сначала дешевые')),
              PopupMenuItem(
                value: 'price DESC',
                child: Text('Сначала дорогие'),
              ),
              PopupMenuItem(
                value: 'brand ASC',
                child: Text('По алфавиту (Бренд)'),
              ),
            ],
          ),
        ],
      ),
      // ТРЕБОВАНИЕ 1 и 2: Список с ItemExtent
      body: ListView.builder(
        itemCount: _gadgets.length,
        itemExtent: 80.0, // ЖЕСТКАЯ ВЫСОТА ДЛЯ ОПТИМИЗАЦИИ (ТРЕБОВАНИЕ 2)
        itemBuilder: (context, index) {
          final g = _gadgets[index];
          return ListTile(
            title: Text('${g.brand} ${g.model}'),
            subtitle: Text('${g.type} • \$${g.price}'),
            trailing: IconButton(
              icon: Icon(Icons.delete, color: Colors.red),
              onPressed: () async {
                await DatabaseHelper.instance.deleteGadget(g.id!);
                _refreshList();
              },
            ),
            onTap: () async {
              // Переход на экран редактирования
              await Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => EditScreen(gadget: g)),
              );
              _refreshList();
            },
          );
        },
      ),
      floatingActionButton: FloatingActionButton(
        child: Icon(Icons.add),
        onPressed: () async {
          await Navigator.push(
            context,
            MaterialPageRoute(builder: (_) => EditScreen()),
          );
          _refreshList();
        },
      ),
    );
  }
}
