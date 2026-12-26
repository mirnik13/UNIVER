# Лабораторная работа 10

Прокат автомобилей на C# / .NET 8, продолжение lab9. Исходная lab9 не изменена. Локальный Jenkins получает Jenkinsfile из Git и выполняет Checkout → Restore → Build → Test → Package → Deploy. Подтвержденные результаты экспериментов и журналы расположены в ../verification и DOCX в папке lab10.

## Среда

Нужны Windows, PowerShell, Git, .NET SDK 9 или новее (решение slnx), работающий Docker Desktop с локальным Kubernetes. Приложения собираются для net8.0; серверный Dockerfile SDK/runtime .NET 8 сохранён из lab8/lab9. Jenkins работает как отдельный локальный процесс с переносимой Java 21, не меняя системную Java. Адрес Jenkins — http://127.0.0.1:18080/, задание RIOT-CICD, один executor, анонимный доступ запрещён.

Переносимая среда находится в ../.local, исходники — в этой папке. Пароль Jenkins находится только в ../.local/jenkins-login.json; в Git и отчёт он не включается. Jenkins запускается от текущего пользователя и получает его PATH, права Docker и kubeconfig. Для учебного задания используйте только доверенный локальный репозиторий.

## Первоначальная подготовка

```powershell
./scripts/setup-tools.ps1
# В первый раз bootstrap запросит пароль новой SQL Server; при повторении Secret сохраняется
./scripts/bootstrap.ps1 -Context docker-desktop
./scripts/start-jenkins.ps1
```

Создан локальный bare remote ../.local/rental-ci.git. Рабочий Git-репозиторий расположен в Lab01. origin указывает на bare remote; Jenkins получает его по git://127.0.0.1:19418/rental-ci.git через локальный git daemon. Порт доступен только на loopback, отправка изменений выполняется локально через `git push origin main`. Это настоящий checkout Git без публикации проекта в облаке.

При переносе проекта на другой компьютер сначала создайте working repo и bare remote, зафиксируйте исходники и настройте origin. Git daemon, запускаемый start-jenkins.ps1, обслуживает remote внутри ../.local. В Jenkins Job используется Pipeline script from SCM, Git, ветка main, Script Path Jenkinsfile.

## Pipeline

Checkout фиксирует SHA, номер Jenkins build и тег в artifacts/build.json и проверяет доступность инструментов из Jenkins. Restore восстанавливает всё решение; Build использует Release и --no-restore. Test запускает 12 unit-проверок, затем отдельный процесс текущей сборки с отдельным префиксом SQL-баз Lab10CiB<номер сборки>, проверку версии, 5 интеграционных сценариев и нагрузку 50 параллельными запросами. Итого 19 проверок до Package.

Package создаёт riot-server:lab10-b<BUILD_NUMBER>-<SHA8> с OCI-меткой полного Git SHA. Deploy меняет image в Deployment namespace lab10, ждёт rollout и проверяет фактическую версию плюс 5 предметных сценариев через Service/port-forward. Итого успешный Pipeline содержит 25 проверок. JUnit XML и артефакты доступны в Jenkins независимо от успеха Test.

Проверки приложения — консольный runner с кодом выхода 0/1. Команда dotnet test их не запускает. Запускать нужно:

```powershell
dotnet build Lab01.slnx -c Release
dotnet run --project Tests -c Release --no-build -- unit
```

Для сетевых режимов задайте SERVER_HOST и SERVER_PORT, затем запускайте integration, load или version. Переменные подключения к SQL берутся CI из Kubernetes Secret в памяти; пароли не входят в Jenkinsfile и логи. CI-тесты используют отдельные базы, а deploy-проверки — данные namespace lab10.

## Ручные эксперименты

Откройте Jenkins, войдите с локальной учётной записью, выберите RIOT-CICD → Build Now. Проверьте шесть этапов, Console Output, Test Result и Artifacts. Для второго успешного выпуска измените Server/BuildInfo.cs, затем git add, git commit и git push, повторите Build Now. Версия в ответе GetServerInfo и тег в Deployment должны измениться.

Для негативного эксперимента временно измените Tests/CiExperiment.cs: ForceFailure => true. Создайте commit, push и запустите Pipeline. Ожидается FAILURE на Test; Package и Deploy пропущены, работающий образ Deployment остаётся прежним. Затем обязательно восстановите false, зафиксируйте исправление и снова выполните Pipeline. По завершении лабораторной ForceFailure восстановлен.

Клиент: в одном терминале выполните `kubectl --context docker-desktop -n lab10 port-forward service/riot-server 16000:5000`, в другом задайте SERVER_HOST=127.0.0.1 и SERVER_PORT=16000, выполните `dotnet run --project Client`. Меню 15 показывает версию и Pod. Меню 1, 2 и 5 позволяют проверить поиск Toyota Corolla, аренду для Ivan Petrov и возврат по фактическому RentalId. Не запускайте ручные аренды одновременно с Pipeline.

## Kubernetes и ограничения

Используется отдельный namespace lab10, собственные SQL Server, PVC и Secret; lab9 продолжает работать отдельно. SQL request 768Mi и limit 2Gi позволяют двум учебным SQL Server разместиться на фактически доступном узле; request не гарантирует достаточности памяти под произвольной нагрузкой. Образ доступен Kubernetes через общий Docker Engine Docker Desktop. Для иных кластеров потребуется registry или отдельная загрузка образа.

Jenkins локальный, без webhook и Poll SCM: выбран разрешённый заданием ручной запуск Build Now после push. На рабочем сервере нужны отдельный агент, ограниченные Kubernetes-права и секреты Jenkins Credentials. В этом учебном варианте Jenkins использует права текущего пользователя. Наследованные Pub/Sub, Primary/Replica и модель консенсуса остаются учебными механизмами в памяти процесса; это не промышленная репликация.
