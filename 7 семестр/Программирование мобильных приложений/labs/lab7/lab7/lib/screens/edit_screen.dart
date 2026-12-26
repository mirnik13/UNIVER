import 'package:flutter/material.dart';

import '../models/gadget.dart';
import '../database/database.dart';

class EditScreen extends StatefulWidget {
  final Gadget? gadget; // Если null -> Создание. Иначе -> Редактирование.

  const EditScreen({Key? key, this.gadget}) : super(key: key);

  @override
  _EditScreenState createState() => _EditScreenState();
}

class _EditScreenState extends State<EditScreen> {
  final _formKey = GlobalKey<FormState>();
  late TextEditingController _brandCtrl;
  late TextEditingController _modelCtrl;
  late TextEditingController _priceCtrl;
  late TextEditingController _typeCtrl;

  @override
  void initState() {
    super.initState();
    // Предзаполнение формы
    _brandCtrl = TextEditingController(text: widget.gadget?.brand ?? '');
    _modelCtrl = TextEditingController(text: widget.gadget?.model ?? '');
    _priceCtrl = TextEditingController(
      text: widget.gadget?.price.toString() ?? '',
    );
    _typeCtrl = TextEditingController(text: widget.gadget?.type ?? '');
  }

  void _save() async {
    if (_formKey.currentState!.validate()) {
      final newGadget = Gadget(
        id: widget.gadget?.id, // Если было изменение, сохраняем ID
        brand: _brandCtrl.text,
        model: _modelCtrl.text,
        price: double.parse(_priceCtrl.text),
        type: _typeCtrl.text,
      );

      if (widget.gadget == null) {
        await DatabaseHelper.instance.insertGadget(newGadget);
      } else {
        await DatabaseHelper.instance.updateGadget(newGadget);
      }
      Navigator.pop(context, true); // Возвращаемся и обновляем список
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.gadget == null ? 'Добавить' : 'Изменить'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Form(
          key: _formKey,
          child: Column(
            children: [
              TextFormField(
                controller: _brandCtrl,
                decoration: InputDecoration(labelText: 'Бренд'),
              ),
              TextFormField(
                controller: _modelCtrl,
                decoration: InputDecoration(labelText: 'Модель'),
              ),
              TextFormField(
                controller: _priceCtrl,
                decoration: InputDecoration(labelText: 'Цена'),
                keyboardType: TextInputType.number,
              ),
              TextFormField(
                controller: _typeCtrl,
                decoration: InputDecoration(
                  labelText: 'Тип (Смартфон/Ноутбук)',
                ),
              ),
              SizedBox(height: 20),
              ElevatedButton(onPressed: _save, child: Text('Сохранить')),
            ],
          ),
        ),
      ),
    );
  }
}
