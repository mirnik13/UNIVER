from pathlib import Path
import json
from docx import Document
from docx.shared import Cm, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

ROOT=Path(__file__).resolve().parents[1]
E=ROOT/'verification'
def read(path): return json.loads((E/path).read_text(encoding='utf-8-sig'))
runs={i:read(f'build-{i}/run.json') for i in [1,2,3,4]}
tests={i:read(f'build-{i}/tests.json') for i in [1,2,3,4]}
meta={i:read(f'build-{i}/build.json') for i in [1,2,3,4]}
gate=read('quality-gate.json'); final=read('final.json')
assert runs[2]['result']==runs[4]['result']=='SUCCESS'
assert runs[3]['result']=='FAILURE' and tests[3]['failCount']==1 and gate['result']=='PASS'
assert tests[2]['passCount']==tests[4]['passCount']==25 and final['version']=='lab10-v2'
doc=Document(); sec=doc.sections[0]
sec.page_width=Cm(21);sec.page_height=Cm(29.7)
sec.top_margin=Cm(1.8);sec.bottom_margin=Cm(1.8);sec.left_margin=Cm(2);sec.right_margin=Cm(1.8)
for name in ['Normal','Title','Heading 1','Heading 2']:
    s=doc.styles[name];s.font.name='Arial';s.font.color.rgb=RGBColor(0,0,0)
    for border in list(s.element.iter(qn('w:pBdr'))): border.getparent().remove(border)
doc.styles['Normal'].font.size=Pt(10.5)
doc.styles['Normal'].paragraph_format.line_spacing=1.1
doc.styles['Normal'].paragraph_format.space_after=Pt(6)
doc.styles['Title'].font.size=Pt(22)
doc.styles['Heading 1'].font.size=Pt(16);doc.styles['Heading 2'].font.size=Pt(12)
for name in ['Heading 1','Heading 2']:
    doc.styles[name].paragraph_format.keep_with_next=True
    doc.styles[name].paragraph_format.space_before=Pt(9)
    doc.styles[name].paragraph_format.space_after=Pt(6)
style=doc.styles.add_style('Command',1);style.font.name='Consolas';style.font.size=Pt(8.5)
style.paragraph_format.space_after=Pt(4);style.paragraph_format.line_spacing=1
f=sec.footer.paragraphs[0];f.alignment=2
field=OxmlElement('w:fldSimple');field.set(qn('w:instr'),'PAGE');f._p.append(field)
doc.core_properties.title='Лабораторная работа 10 Автоматизация CI CD приложения проката автомобилей'
doc.core_properties.author=''
def p(t): doc.add_paragraph(t)
def h(t): doc.add_heading(t,2)
def page(t): doc.add_page_break();doc.add_heading(t,1)
def cmd(t):
    for line in t.splitlines(): doc.add_paragraph(line,'Command')
def table(headers,rows,widths):
    t=doc.add_table(rows=1,cols=len(headers));t.style='Light Shading Accent 1';t.autofit=False
    for c,v in zip(t.rows[0].cells,headers):c.text=v
    repeat=OxmlElement('w:tblHeader');t.rows[0]._tr.get_or_add_trPr().append(repeat)
    for row in rows:
        for c,v in zip(t.add_row().cells,row):c.text=str(v)
    for row in t.rows:
        for c,w in zip(row.cells,widths):
            c.width=Cm(w)
            for para in c.paragraphs:
                para.paragraph_format.space_after=Pt(4)
                for run in para.runs:run.font.size=Pt(9)

doc.add_paragraph('Лабораторная работа 10','Title')
doc.add_heading('Автоматизация CI CD приложения проката автомобилей',1)
p('Jenkins Pipeline с получением кода из Git и развертыванием в Kubernetes')
p('Дата проверки 30 ноября 2026 года. Проект размещен в lab10/Lab01 и продолжает lab9. Предметная область — аренда автомобилей, вариант 11. Исходные файлы lab9 сохранены; ее приложение продолжает работать в отдельном namespace.')
h('Результат работы')
p('Подготовлен и фактически выполнен Jenkins Pipeline Checkout → Restore → Build → Test → Package → Deploy. Jenkins получает Jenkinsfile и исходный код из локального Git remote, собирает приложение .NET 8, публикует JUnit-отчеты, создает образ с уникальным тегом и обновляет Deployment в namespace lab10.')
p('Успешные сборки №2 и №4 содержат по 25 пройденных проверок. Сборка №3 с намеренно ошибочным unit-тестом завершилась FAILURE: Package и Deploy пропущены, новый образ не создан, работавший Deployment не изменен. После исправления теста и изменения исходной версии успешно развернута lab10-v2.')
p('Первый технический запуск №1 выявил ошибку передачи кавычек в docker inspect из Windows PowerShell. Она исправлена переходом на разбор JSON. Этот запуск также сохранен в доказательствах и отдельно отражен в результатах.')
h('Итоговая среда')
table(['Компонент','Состояние'],[
('Jenkins','LTS 2.580.3, переносимая Java 21, http://127.0.0.1:18080/, задание RIOT-CICD'),
('Git','Рабочая ветка main и отдельный локальный bare remote; получение Jenkins по git://127.0.0.1:19418/rental-ci.git'),
('Kubernetes',f"Контекст docker-desktop, namespace lab10, Ready серверов {final['ready']}, SQL Server и PVC Bound"),
('Версия',f"{final['version']}; образ {final['image']}")],[3.5,13.5])
p('Далее приведены изменения относительно lab9, объяснение каждого этапа, фактические результаты, ручная проверка, диагностика и ограничения учебной конфигурации.')

page('1 Основа проекта и изменения приложения')
h('Что перенесено из lab9')
p('Сохранены Client, Contracts, Server, Semaphore, Tests, решение Lab01.slnx, Dockerfile, Dockerfile.tests, compose.yaml и конфигурация Kubernetes. Не переносились bin, obj, локальные секреты, runtime Jenkins и старые отчеты. Код предметных операций, SQL-транзакции, защита от двойной аренды, инициализация через sp_getapplock, Pub/Sub и учебная модель консенсуса унаследованы из lab9.')
h('Новая операция версии')
p('Server/BuildInfo.cs содержит версию исходного кода. Contracts/dataClasses/Operations.cs дополнен GetServerInfo. В RequestHandler добавлена успешная обработка этой операции: ответ содержит Version, Instance и Mode. Ответ не выполняет SQL-запрос и позволяет проверить, какой бинарный выпуск обслуживает клиента.')
p('Server/Program.cs печатает [VERSION] при старте. В Client/Program.cs добавлен пункт меню 15 для запроса версии и имени Pod. Благодаря этому проверка CD подтверждает новое поведение программы, а не только изменение текста image в Deployment. В успешном повторном выпуске BuildInfo изменен с lab10-v1 на lab10-v2.')
h('Сохранение прежнего поведения')
p('Поиск автомобиля, создание аренды, возврат, отмена и искусственный откат продолжают работать через прежний TCP-протокол JSON по строкам. Новая операция дополняет протокол; старые названия операций и формат их данных не изменены.')
p('Один исходный файл Operations.cs был записан в Windows-1251. В копии lab10 он приведен к UTF-8 с сохранением текста. Это позволяет одинаково читать и изменять исходники локально, в Git и в контейнерной сборке.')
h('Оставшиеся учебные ограничения')
p('Пять Node модели консенсуса существуют в памяти одного процесса и не являются Kubernetes Node. Primary и Replica — две базы одного SQL Server с имитационной репликацией. CI/CD не превращает эти механизмы в промышленный кластер. Semaphore сохранен как предыдущий серверный вариант и собирается вместе с решением, но Pipeline разворачивает основной Server.')

page('2 Файлы автоматизации и Git')
table(['Файл','Назначение'],[
('Jenkinsfile','Шесть последовательных этапов; запрет параллельных запусков; тайм-аут; публикация JUnit и артефактов.'),
('ci/pipeline.ps1','Проверки инструментов, сборка, тестовая среда, Package и Deploy с контролем кодов возврата.'),
('ci/jenkins-init.groovy','Первичная настройка локального Jenkins, авторизации, одного executor и SCM-задания RIOT-CICD.'),
('scripts/setup-tools.ps1','Переносимые Java 21, Jenkins LTS и плагины с проверкой SHA256 дистрибутивов.'),
('scripts/start-jenkins.ps1','Запуск Jenkins и локального Git daemon в скрытых окнах, сохранение PID и локальных данных входа.'),
('scripts/jenkins-api.ps1','Авторизованный запуск, просмотр состояния и сбор артефактов Jenkins через локальный HTTP API.'),
('scripts/bootstrap.ps1','Однократная подготовка namespace, SQL, Secret, PVC, сервера и Service; сохранение Secret при повторении.')],[5,12])
h('Структура репозиториев')
p('Рабочий Git-репозиторий расположен в lab10/Lab01. origin указывает на lab10/.local/rental-ci.git — отдельный bare remote без рабочей копии. Разработчик создает commit в Lab01 и выполняет push в remote. Jenkins получает код по git-протоколу на loopback-порту 19418, что проверено реальным checkout.')
p('Публикация в GitHub не требуется: локальный Git remote обеспечивает раздельные commit, push и clone. Git daemon принимает подключения только на 127.0.0.1; учетные данные внешнего Git-сервиса не используются. В Job выбраны Git, ветка main и Script Path Jenkinsfile.')
h('Что исключено из Git и Docker context')
p('В .gitignore исключены artifacts, bin, obj, .vs, .env и .local. В .dockerignore дополнительно исключены artifacts и .local. Jenkins home, его пароль, bare remote и скачанные инструменты находятся вне рабочего репозитория. Файлы с паролями и kubeconfig в Git не добавлены.')

page('3 Настройка Jenkins и его окружение')
h('Почему используется переносимая Java')
p('В PATH компьютера присутствовала Java 8, несовместимая с выбранным Jenkins LTS. Поэтому в lab10/.local/java21 распакована отдельная Temurin JRE 21.0.13.1; системная Java не заменялась. Jenkins WAR 2.580.3 и Java получены из официальных источников, SHA256 проверены перед запуском.')
p('Официальный Jenkins Plugin Installation Manager установил workflow-aggregator, git, pipeline-stage-view и junit вместе с зависимостями. Jenkins запускается отдельным процессом пользователя с лимитом Java heap 768 MiB. Служба Windows не создавалась.')
h('Доступ к инструментам')
p('В Checkout именно из процесса Jenkins проверяются git, dotnet, docker и kubectl. Использован .NET SDK 9.0.305 для решения slnx, целевая платформа проектов net8.0. Docker Desktop и kubectl доступны через PATH. Процесс Jenkins наследует kubeconfig текущего пользователя и явно указывает контекст docker-desktop и namespace lab10.')
p('Успешные Restore, Build, Test, Package и Deploy доказывают доступность инструментов из Jenkins, а не только из отдельного терминала. В чистой сборке сохранено одно унаследованное предупреждение CS1998 о методе модели консенсуса без await; ошибок компиляции нет.')
h('Авторизация и локальная область доступа')
p('Jenkins слушает только http://127.0.0.1:18080. Создан пользователь lab10 со случайным паролем; анонимный доступ запрещен. Данные входа хранятся в lab10/.local/jenkins-login.json и не печатаются в Pipeline или отчет. Jenkins API использует эту учетную запись и CSRF crumb; токен не записан в исходниках.')
p('Учебный Jenkins выполняет доверенный локальный код от текущего пользователя, поэтому его права к Docker и Kubernetes широкие. Для рабочего сервера нужны отдельный агент, Jenkins Credentials и ограниченная Kubernetes Role. Локальную конфигурацию не следует считать готовой для публичного доступа.')

page('4 Этапы Checkout Restore и Build')
h('Последовательность Pipeline')
p('Jenkinsfile хранится в Git. В Job настроен Pipeline script from SCM; Jenkins сначала получает этот файл, затем выполняет явный checkout scm. skipDefaultCheckout исключает второй неявный checkout, deleteDir очищает только рабочую копию задания Jenkins. Источник Lab01 и bare remote не удаляются.')
p('disableConcurrentBuilds предотвращает одновременное изменение одной среды развертывания. Общий тайм-аут Pipeline составляет 25 минут, сохраняются последние 20 сборок. После обязательного неуспешного этапа следующие этапы пропускаются. post always публикует доступные результаты даже после ошибки.')
h('Checkout')
p('В artifacts/build.json сохраняются полный Git SHA, версия из BuildInfo, номер Jenkins build и уникальный тег образа. Вывод git log показывает реально полученный commit. Далее выполняется проверка доступности .NET, Docker Engine и Deployment из окружения агента.')
cmd('git rev-parse HEAD\ngit log -1 --format="%H %s"\ndotnet --version\ndocker info\nkubectl --context docker-desktop -n lab10 get deployments')
h('Restore и Build')
cmd('dotnet restore Lab01.slnx\ndotnet build Lab01.slnx -c Release --no-restore')
p('Restore подготавливает NuGet-зависимости всех пяти проектов. Build использует Release и не повторяет восстановление. Если любая внешняя команда завершается ненулевым кодом, Run в ci/pipeline.ps1 выбрасывает ошибку, PowerShell возвращает ненулевой статус, Jenkins прекращает обязательную последовательность.')
p('Технический запуск №1 подтвердил этот механизм на ошибке Package, а намеренный запуск №3 — на ошибке Test. Пропуск этапа проверяется по Console Output, а не только по цвету Stage View, где пропущенный этап может наследовать статус предыдущей ошибки.')

page('5 Тесты и изоляция проверяемой версии')
table(['JUnit файл','Проверки','Число'],[
('unit-tests.xml','Конфигурация, запросы, валидация, недоступный сервер, версия и CI quality gate',12),
('test-version-tests.xml','Версия отдельно запущенного сервера из текущей сборки',1),
('integration-tests.xml','Аренда и возврат; невалидный запрос; отсутствие автомобиля; отмена; откат',5),
('load-tests.xml','50 параллельных запросов поиска с проверкой каждого ответа',1),
('deploy-version-tests.xml','Версия уже развернутого в Kubernetes сервера',1),
('deploy-integration-tests.xml','Пять предметных сценариев после развертывания через Service',5)],[5.7,9.5,1.8])
h('Проверки до создания образа')
p('Test сначала запускает 12 unit-проверок. При ошибке не создается даже интеграционная среда этого этапа. Затем CI открывает временный port-forward к SQL Service lab10, читает пароль из Kubernetes Secret в память и запускает отдельный процесс только что собранного Server.dll.')
p('Для каждого номера сборки используется собственный префикс баз Lab10CiB<номер>. Поэтому CI проверяет новый код и не подменяет его уже работающей предыдущей версией приложения. Версия тестового сервера, 5 интеграционных сценариев и нагрузочный сценарий дают еще 7 проверок, всего до Package — 19.')
h('Что изменено в Tests')
p('Нагрузочный сценарий из lab9 выделен из Integration в режим load. Добавлен режим version. Две новые unit-проверки проверяют GetServerInfo и управляемый CI quality gate. Tests/CiExperiment.cs содержит переключатель намеренного сбоя, который в итоговом исходном коде восстановлен в false.')
p('Runner сохраняет названия и ошибки проверок и по --junit создает XML, который Jenkins публикует штатным шагом junit. При любой ошибке сохраняется код выхода 1. dotnet test не запускает этот консольный runner; необходимо выполнять Tests DLL либо dotnet run --project Tests с нужным режимом. Временные процессы и окружение очищаются в finally.')

page('6 Создание образа и автоматическое развертывание')
h('Package')
p('Используется серверный Dockerfile из lab8 и lab9: сборка в .NET SDK 8, запуск в runtime 8. В Pipeline добавлены уникальный тег с номером Jenkins и началом SHA и OCI-метка полного commit. Это позволяет связать исходники, запуск Jenkins и развернутый контейнер.')
cmd('docker build --label org.opencontainers.image.revision=<SHA> -t <image> .\ndocker image inspect <image>')
p(f"Первый успешный выпуск: {meta[2]['image']}. Повторный успешный выпуск: {meta[4]['image']}. Файл image.json содержит идентификатор созданного образа, его тег и проверенную метку revision.")
p('Первоначально применялся Go template с вложенными кавычками. Windows PowerShell изменял передачу этих кавычек native-команде, что приводило к ошибке function org not defined. Исправление читает полный JSON docker inspect и сравнивает строковое значение метки без вложенного шаблона.')
h('Deploy')
cmd('kubectl --context docker-desktop -n lab10 set image deployment/riot-server server=<image>\nkubectl --context docker-desktop -n lab10 rollout status deployment/riot-server --timeout=180s')
p('Jenkins обновляет image существующего Deployment и ожидает завершения rollout. Затем проверяет image и готовность через Kubernetes API, сохраняет список Pod, открывает временный port-forward к Service и выполняет проверку версии и 5 предметных сценариев. Сам успешный set image не считается доказательством работоспособности.')
p('Образы доступны Kubernetes напрямую через общий Docker Engine Docker Desktop; registry в этом локальном эксперименте не используется. Для другого кластера понадобятся registry и imagePullSecret либо отдельная загрузка образа. RollingUpdate с maxSurge=1 и maxUnavailable=0 допускает временный дополнительный Pod.')

page('7 Kubernetes и сохранность данных')
h('Отдельная среда lab10')
p('Все скопированные YAML переведены с namespace lab9 на lab10. Сохранены Deployment riot-server, ClusterIP Service riot-server, ConfigMap riot-config, Secret rental-db-secret, headless SQL Service, StatefulSet и PVC. Начальный образ имеет тег lab10-bootstrap, дальнейшие теги назначаются Jenkins. Приложение lab9 продолжает работать с тремя серверными репликами.')
table(['Параметр','Фактический результат'],[
('Кластер',final['kubernetesVersion']+'; docker-desktop Ready'),
('Namespace','lab10'),
('Deployment',str(final['ready'])+' Ready серверная реплика'),
('Service',final['serviceIP']+':5000 TCP, targetPort tcp'),
('SQL и хранение','Собственный rental-db-0, PVC '+final['pvcStatus']+', 2 GiB, hostpath'),
('Образ',final['image']),('Версия',final['version'])],[4.1,12.9])
h('Ресурсы')
p('У SQL Server lab10 request уменьшен до 768 MiB, limit составляет 2 GiB. При проверке Docker и узел сообщали около 4 GB доступной памяти, и две SQL Server с request 2 GiB каждая не могли бы разместиться вместе с остальными Pod. Request задает резервирование планировщика, а limit — верхнюю границу; это учебная настройка, а не обещание достаточности памяти под любой нагрузкой.')
h('Изоляция')
p('SQL Server и его Secret у lab10 собственные. Рабочие базы RentalDb_Primary и RentalDb_Replica находятся в SQL lab10, а временные CI-базы используют префиксы Lab10CiB. При смене образа серверного Pod SQL и PVC сохраняются. Пароль Secret при повторном bootstrap не заменяется, иначе он разошелся бы с паролем уже созданной SQL Server.')
p('PVC не заменяет резервное копирование. Одна серверная реплика, одна БД и один локальный Kubernetes Node не обеспечивают защиту от отказа компьютера. Цель работы — автоматизация доставки проверенной версии.')

page('8 Фактические запуски и негативный эксперимент')
table(['Build','Git SHA','Результат','Наблюдение'],[
('1',meta[1]['revision'][:8],'FAILURE','19 тестов успешны; Package остановлен на docker inspect; Deploy пропущен.'),
('2',meta[2]['revision'][:8],'SUCCESS','Все 6 этапов, 25 PASS, версия lab10-v1 развернута.'),
('3',meta[3]['revision'][:8],'FAILURE','Unit: 11 PASS и 1 ожидаемая ошибка. Package и Deploy пропущены.'),
('4',meta[4]['revision'][:8],'SUCCESS','Тест исправлен; исходная версия изменена на lab10-v2; 25 PASS, новый образ развернут.')],[1.2,2.5,2.4,10.9])
h('Доказательство остановки доставки')
p('Для сборки №3 ForceFailure изменен на true настоящим commit и push. В Console Output сохранены сообщения Stage Package skipped due to earlier failure(s) и Stage Deploy skipped due to earlier failure(s). Test завершился ненулевым кодом, статус всего Pipeline — FAILURE. JUnit-отчет с единственной ожидаемой ошибкой опубликован.')
p(f"Образ Deployment до и после сбоя: {gate['imageBefore']}. Поколение Deployment осталось {gate['generationBefore']}. Образ с тегом неуспешной сборки №3 отсутствует в Docker. Таким образом, сохранение предыдущей версии подтверждено через API и проверку Docker, а не только по интерфейсу Jenkins.")
h('Повторная доставка')
p(f"После восстановления ForceFailure=false в Server/BuildInfo.cs изменено значение версии. Commit {meta[4]['revision']} получен Jenkins и записан в метку Docker-образа. Ответ GetServerInfo от Kubernetes содержит {final['version']}; это подтверждает фактический запуск нового кода.")
p('Все артефакты каждого запуска сохранены в verification/build-N: console.log, run.json, stages.json, tests.json, build.json, JUnit XML и доступные журналы. quality-gate.json содержит проверку неизменности развертывания; final.json — итоговое состояние.')

page('9 Ручная проверка Jenkins')
h('Запуск подготовленной среды')
p('Откройте PowerShell из lab10/Lab01. Docker Desktop и Kubernetes должны работать. На текущем компьютере инструменты и Git уже подготовлены, поэтому повторная установка не требуется. После перезапуска компьютера выполните:')
cmd('./scripts/start-jenkins.ps1')
p('Откройте http://127.0.0.1:18080/. Логин lab10; пароль находится в lab10/.local/jenkins-login.json. Скопируйте его локально для входа и не добавляйте файл в Git. Подождите завершения запуска Jenkins, если страница еще недоступна.')
h('Проверка задания')
p('Откройте RIOT-CICD → Configure. В Pipeline должны быть Pipeline script from SCM, SCM Git, URL git://127.0.0.1:19418/rental-ci.git, ветка */main, Script Path Jenkinsfile. Вернитесь к заданию и выберите Build Now. В истории появится следующий номер сборки.')
p('Проверьте Stage View: Checkout, Restore, Build, Test, Package, Deploy. Откройте Console Output и найдите Git SHA, команды .NET, итоги тестов, тег образа, rollout и ответ версии. В Test Result ожидаются 25 успешных проверок, в Artifacts — build.json, image.json, deployment.json и шесть JUnit-файлов.')
h('Проверка через подготовленный API helper')
cmd('./scripts/jenkins-api.ps1 -Action Build\n./scripts/jenkins-api.ps1 -Action Status\n./scripts/jenkins-api.ps1 -Action Collect -BuildNumber <номер>')
p('Build запускает тот же Jenkins Job, а не локальную имитацию Pipeline. Status показывает фактические состояния этапов. Collect после завершения сохраняет Console Output, JUnit-результаты и артефакты в verification/build-N. Пароль читается helper в память и не выводится.')
h('Проверка нового commit')
p('Измените Server/BuildInfo.cs, например с lab10-v2 на lab10-v3. Создайте commit, выполните git push origin main и Build Now. Ожидается новый SHA в Checkout, новый уникальный тег и новая версия в GetServerInfo после Deploy. Сам push не запускает Job автоматически: выбран разрешенный заданием ручной запуск, Poll SCM и webhook не настроены.')

page('10 Ручная проверка приложения и ошибки теста')
h('Доступ к приложению')
p('В одном терминале оставьте работающей команду:')
cmd('kubectl --context docker-desktop -n lab10 port-forward service/riot-server 16000:5000')
p('В другом терминале из lab10/Lab01:')
cmd("$env:SERVER_HOST='127.0.0.1'\n$env:SERVER_PORT='16000'\ndotnet run --project Client")
p('Меню 15 должно показать lab10-v2 и имя Pod, соответствующее текущему выпуску. Меню 1: Toyota Corolla → IsAvailable=true. Меню 2: Toyota Corolla, Ivan Petrov, 01.01.2027–05.01.2027 → успешная аренда; сохраните фактический RentalId. Повторный поиск показывает занятость. Меню 5 с этим ID возвращает автомобиль; поиск снова показывает доступность.')
p('Создайте аренду Ford Focus и отмените ее через меню 6; повторная отмена дает RENTAL_NOT_FOUND. Пустая модель дает INVALID_DATA, отсутствующая модель — CAR_NOT_FOUND. Меню 3 со свободной Honda Civic моделирует ошибку: после нее автомобиль остается свободным. Не запускайте ручные аренды одновременно с Pipeline.')
h('Повторение негативного эксперимента')
p('Сохраните текущий image Deployment. В Tests/CiExperiment.cs временно установите ForceFailure => true, создайте commit, push и Build Now. Ожидается FAILURE этапа Test, одна ошибка в JUnit, сообщения о пропуске Package и Deploy. Убедитесь, что образ и поколение Deployment остались прежними.')
cmd("kubectl --context docker-desktop -n lab10 get deployment riot-server -o yaml\ngit add Tests/CiExperiment.cs\ngit commit -m 'Experiment with failing unit test'\ngit push origin main")
p('После демонстрации восстановите false, создайте исправляющий commit, push и повторите Pipeline. Итог должен быть SUCCESS. В сданной работе переключатель уже восстановлен в false, а исправляющий выпуск фактически выполнен.')

page('11 Диагностика и воспроизводимость')
table(['Симптом','Проверка и исправление'],[
('Jenkins не запускается','Использовать переносимую Java 21, проверить .local/jenkins-error.log, порт 18080 и PID. Java 8 из PATH не подходит.'),
('Git checkout не проходит','Проверить git daemon, порт 19418, remote, ветку main, путь Jenkinsfile и push. Для доверенной папки с другим владельцем Windows указать точный safe.directory без глобального wildcard.'),
('Команда доступна только вручную','Проверить PATH и учетную запись Jenkins; после изменения окружения перезапустить процесс Jenkins.'),
('Ошибка Restore или Build','Проверить доступ NuGet, .NET SDK и Console Output. SDK 9 нужен для решения slnx, проекты остаются net8.0.'),
('Test FAILURE','Открыть Test Result и XML. Для учебного сбоя восстановить ForceFailure=false и выполнить commit/push.'),
('Package не видит Docker','Проверить docker info из Jenkins и права текущей учетной записи. JSON image inspect исключает проблему вложенных кавычек.'),
('Pod Pending','Проверить describe, события, PVC и requests. Ресурсы lab9 и lab10 одновременно используют один узел.'),
('ImagePullBackOff','Сверить тег Package и Deployment, доступность образа в общем Docker Engine, imagePullPolicy.'),
('Deploy завершился, запросы не работают','Проверить SQL, Ready, Service selector, endpoints, port-forward и фактическую версию GetServerInfo.')],[4.3,12.7])
h('Как читать результат')
p('Успешные Docker build и kubectl set image сами по себе недостаточны. В работе проверены полный проход Jenkins, SHA и метка образа, rollout, фактический image API, ответ версии и предметные операции. На ошибочном тесте отдельно подтверждены отсутствие образа и неизменность поколения Deployment.')
h('Файлы доказательств')
p('bootstrap.log содержит первичное развертывание. jenkins-plugins.log — установку плагинов. build-1…build-4 содержат результаты реальных Jenkins-запусков. quality-gate-before.json и quality-gate.json фиксируют негативный эксперимент. final.json и client-menu.log подтверждают итоговую среду и доступ клиента. Файлы credentials и kubeconfig в доказательства не копируются.')

page('12 Сравнение и выводы для защиты')
table(['Действие','Ручной запуск lab9','Автоматизация lab10'],[
('Получение кода','Рабочая папка пользователя','Jenkins получает Jenkinsfile и commit из Git remote'),
('Сборка и проверки','Команды запускаются вручную','Restore, Build и Test обязательны и последовательны'),
('Версия образа','Тег lab9','Номер Jenkins build, SHA8 и метка полного SHA'),
('Ошибка теста','Нужен ручной контроль продолжения','Pipeline прекращает доставку и публикует JUnit'),
('Обновление','apply/set image вручную','Package и Deploy после успешного Test'),
('Контроль результата','Просмотр Pod и операции клиента','rollout, проверка image, версии и 5 предметных сценариев'),
('Доказательства','Локальные журналы','История Jenkins, Test Result, Artifacts и экспорт verification')],[3.5,6.5,7])
h('CI Delivery и Deployment')
p('Continuous Integration объединяет получение изменений, сборку и автоматические проверки. Continuous Delivery подготавливает проверенный выпуск к развертыванию, которое может требовать отдельного решения. Continuous Deployment автоматически развертывает прошедший проверки выпуск. В этой работе запуск Job ручной, но после запуска переход от тестов к развертыванию автоматический, без дополнительного подтверждения Deploy.')
h('Преимущества и границы')
p('Pipeline воспроизводимо связывает commit, тесты, образ и работающую версию и блокирует доставку при неуспешном обязательном этапе. Конфигурация находится в Git и проверена повторным изменением кода. Доступность старой версии во время негативного теста подтверждена отдельно.')
p('Ограничения: один локальный компьютер, один Jenkins executor, локальный Git remote и Docker Engine, одна реплика сервера lab10, широкие права текущего пользователя. CI-базы оставлены для анализа и при длительном использовании требуют политики очистки. Внедрение registry, отдельного агента, разграничения прав и полноценной репликации выходит за учебную конфигурацию.')
h('Источники')
p('Задание: lab10/ЛР_10_РиОТ.docx. Основа приложения: lab9/Lab01. Подтвержденные результаты получены из локального Jenkins API, Docker и Kubernetes.')
p('Jenkins WAR и Java\nhttps://www.jenkins.io/doc/book/installing/war-file/\nhttps://www.jenkins.io/doc/administration/requirements/java/')
p('Jenkins Pipeline и синтаксис\nhttps://www.jenkins.io/doc/book/pipeline/syntax/')

output=ROOT/'ЛР10_Изменения_и_проверка.docx'
doc.save(output)
print(output)
