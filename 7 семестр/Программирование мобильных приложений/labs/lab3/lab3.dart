import 'dart:async';
import 'dart:convert';

mixin DiagnosticsLogger {
  void logDiagnostic(String message) {
    print("LOG: $message");
  }
}

class Gadget implements Comparable<Gadget> {
  String brand;
  String model;
  double price;

  Gadget(this.brand, this.model, this.price);

  @override
  int compareTo(Gadget other) {
    return price.compareTo(other.price);
  }

  Map<String, dynamic> toJson() => {
    'brand': brand,
    'model': model,
    'price': price,
  };

  factory Gadget.fromJson(Map<String, dynamic> json) {
    return Gadget(
      json['brand'],
      json['model'],
      (json['price'] as num).toDouble(),
    );
  }

  @override
  String toString() => '$brand $model (\$${price.toStringAsFixed(2)})';
}

class GadgetIterator implements Iterator<Gadget> {
  int _index = -1;
  final List<Gadget> _gadgets;

  GadgetIterator(this._gadgets);

  @override
  Gadget get current => _gadgets[_index];

  @override
  bool moveNext() {
    _index++;
    return _index < _gadgets.length;
  }
}

class GadgetIterable extends Iterable<Gadget> {
  final List<Gadget> _gadgets;

  GadgetIterable(this._gadgets);

  @override
  Iterator<Gadget> get iterator => GadgetIterator(_gadgets);
}

class Smartphone extends Gadget with DiagnosticsLogger {
  String os;

  Smartphone(String brand, String model, double price, this.os)
    : super(brand, model, price);

  void testHardware() {
    logDiagnostic(
      "Тестирование смартфона $brand. ОС: $os - Аппаратная часть в норме",
    );
  }
}

class Laptop extends Gadget with DiagnosticsLogger {
  Laptop(super.brand, super.model, super.price);

  void testCoolingSystem() {
    logDiagnostic("Тестирование ноутбука $brand - Кулеры работают на 100%");
  }
}

Future<String> fetchFirmware(String version) async {
  print("Начало загрузки прошивки $version...");
  await Future.delayed(Duration(seconds: 2));

  if (version == "error_version") {
    throw Exception("Сервер недоступен (404).");
  }
  return "Прошивка $version успешно загружена в память.";
}

//один поток
Stream<int> singleStreamProgress(int steps) async* {
  for (int i = 1; i <= steps; i++) {
    await Future.delayed(Duration(milliseconds: 500));
    yield i * 20;
  }
}

//широковещательный поток
Stream<String> broadcastSystemEvents() {
  StreamController<String> controller = StreamController<String>.broadcast();

  Future(() async {
    await Future.delayed(Duration(seconds: 1));
    controller.add("Wi-Fi подключен");

    await Future.delayed(Duration(seconds: 1));
    controller.add("Низкий заряд батареи!");

    await Future.delayed(Duration(seconds: 1));
    controller.add("Bluetooth отключен");

    controller.close();
  });

  return controller.stream;
}

void main() async {
  print("Mixins");
  var phone = Smartphone("Apple", "iPhone 15", 999.0, "iOS");
  var laptop = Laptop("Dell", "XPS 13", 1200.0);
  phone.testHardware();
  laptop.testCoolingSystem();

  print("\nСериализация и десериализация JSON");
  var phoneJson = phone.toJson();
  print("Объект в JSON (Map): $phoneJson");

  //в строку
  String jsonString = jsonEncode(phoneJson);
  print("Строка JSON: $jsonString");

  //в объект
  Map<String, dynamic> decodedMap = jsonDecode(jsonString);
  var newGadget = Gadget.fromJson(decodedMap);
  print("Восстановленный гаджет: ${newGadget.brand} ${newGadget.model}");

  print("\nComparable");
  List<Gadget> myGadgets = [laptop, phone, Gadget("Xiaomi", "Band 8", 45.0)];
  print("До сортировки: $myGadgets");
  myGadgets.sort(); // метод compareTo
  print("После сортировки (по цене): $myGadgets");

  print("\nIterator и Iterable");
  GadgetIterable iterableGadgets = GadgetIterable(myGadgets);
  for (var gadget in iterableGadgets) {
    print("Итерация: $gadget");
  }

  print("\nДемонстрация Future");
  fetchFirmware("v1.0.2")
      .then((result) => print("УСПЕХ: $result"))
      .catchError((error) => print("ОШИБКА: $error"))
      .whenComplete(() => print("Процесс загрузки первой прошивки завершен."));

  fetchFirmware("error_version")
      .then((result) => print("УСПЕХ: $result"))
      .catchError((error) => print("ПЕРЕХВАЧЕНА ОШИБКА: $error"));

  await Future.delayed(Duration(seconds: 5));

  print("\nSingle Subscription Stream");
  print("Начало");
  var progressStream = singleStreamProgress(5);
  await for (final progress in progressStream) {
    print("Прогресс: $progress%");
  }

  print("\nBroadcast Stream");
  var eventsStream = broadcastSystemEvents();

  var warningStream = eventsStream.where((event) => event.contains("ВНИМАНИЕ"));

  warningStream.listen((event) {
    print("Окак: $event");
  });

  StreamSubscription<String> normalSub = eventsStream.listen((event) {
    print("ЛОГЕР: $event");
  });

  await Future.delayed(Duration(milliseconds: 1500));
  print("[Отмена ЛОГЕРа");
  normalSub.cancel();
} //dart run main.dart
