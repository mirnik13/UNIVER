class Gadget {
  final int? id;
  final String brand;
  final String model;
  final double price;
  final String type; // Например: "Смартфон", "Ноутбук"

  Gadget({this.id, required this.brand, required this.model, required this.price, required this.type});

  // Метод для записи в БД или конвертации в JSON (для файлов)
  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'brand': brand,
      'model': model,
      'price': price,
      'type': type,
    };
  }

  // Метод для чтения из БД или JSON
  factory Gadget.fromMap(Map<String, dynamic> map) {
    return Gadget(
      id: map['id'],
      brand: map['brand'],
      model: map['model'],
      price: map['price'],
      type: map['type'],
    );
  }
}