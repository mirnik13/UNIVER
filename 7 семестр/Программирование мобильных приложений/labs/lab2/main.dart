abstract class TechDevice {
  String brand;
  int releaseYear;

  TechDevice(this.brand, this.releaseYear);

  void performAction();
}

class Smartphone extends TechDevice {
  String operatingSystem;

  Smartphone(super.brand, super.releaseYear, this.operatingSystem);

  @override
  void performAction() {
    print("$brand запускает приложения на ОС $operatingSystem.");
  }
}

class Laptop extends TechDevice {
  String processor;

  Laptop(super.brand, super.releaseYear, this.processor);

  @override
  void performAction() {
    print("$brand вычисляет данные с помощью процессора $processor.");
  }
}

abstract class Chargeable {
  void startCharging();
  void stopCharging();
}

class SmartWatch implements Chargeable {
  String watchModel;

  SmartWatch(this.watchModel);

  @override
  void startCharging() {
    print("Умные часы $watchModel: Зарядка начата.");
  }

  @override
  void stopCharging() {
    print("Умные часы $watchModel: Зарядка завершена.");
  }
}

class Gadget {
  String model;
  int price;

  static int gadgetCount = 0;

  Gadget(this.model, this.price) {
    gadgetCount++;
  }

  Gadget.budget(String model) : this(model, 99);

  String get gadgetModel => model;

  set gadgetPrice(int price) {
    if (price > 0) {
      this.price = price;
    }
  }

  static void showGadgetCount() {
    print("Всего создано гаджетов: $gadgetCount");
  }

  void connectToNetwork({required String networkName}) {
    print("$model подключается к сети: $networkName.");
  }

  void updateFirmware([String version = "1.0.0"]) {
    print("$model обновляет прошивку до версии $version.");
  }

  void executeTask(Function task) {
    print("Запуск системной задачи для $model...");
    task();
  }
}

void main() {
  print("Smartphone и Laptop");
  Smartphone phone = Smartphone("Apple", 2023, "iOS");
  Laptop laptop = Laptop("Dell", 2022, "Intel Core i7");

  phone.performAction();
  laptop.performAction();

  print("\n интерфейс Chargeable с SmartWatch");
  SmartWatch watch = SmartWatch("Samsung Galaxy Watch");
  watch.startCharging();
  watch.stopCharging();

  print("\nДемонстрация работы с Gadget");
  Gadget gadget1 = Gadget("iPad Pro", 800);
  Gadget gadget2 = Gadget.budget("Amazon");

  Gadget.showGadgetCount();

  print("Модель гаджета: ${gadget1.gadgetModel}");
  gadget1.gadgetPrice = 850;
  print("Цена гаджета после обновления: \$${gadget1.price}");

  print("\n=== Методы с параметрами ===");
  gadget1.connectToNetwork(networkName: "Home_5G");

  gadget2.updateFirmware();
  gadget2.updateFirmware("2.1.4");

  gadget1.executeTask(() => print("Синхронизация данных завершена успешно."));
}
