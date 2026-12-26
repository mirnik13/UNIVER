from pathlib import Path
import json
from docx import Document
from docx.shared import Cm, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

ROOT=Path(__file__).resolve().parents[1]
K8S=json.loads((ROOT/'verification/kubernetes-results.json').read_text(encoding='utf-8-sig'))
FINAL=json.loads((ROOT/'verification/kubernetes-final.json').read_text(encoding='utf-8-sig'))
required={'Initial','ScaleUp','ScaleDown','ScaleRestored','PodReplacement','ReplacementUID','ConfigMapUpdated','APP_MODE','BadImage','ImageRestored','ConfigMapRestored'}
assert required <= {r['stage'] for r in K8S} and all(r['result']=='PASS' for r in K8S)
assert FINAL['result']=='PASS' and FINAL['readyReplicas']==3
REPLACEMENT=next(r for r in K8S if r['stage']=='ReplacementUID')
BAD_IMAGE=next(r for r in K8S if r['stage']=='BadImage')
assert (ROOT/'verification/kubernetes-native.log').read_text(encoding='utf-8-sig').count('успешно 6, ошибок 0')==4
assert 'успешно 6, ошибок 0' in (ROOT/'verification/kubernetes-host-integration.log').read_text(encoding='utf-8-sig')
doc=Document()
sec=doc.sections[0]
sec.page_width=Cm(21); sec.page_height=Cm(29.7)
sec.top_margin=Cm(1.8); sec.bottom_margin=Cm(1.8)
sec.left_margin=Cm(2.1); sec.right_margin=Cm(1.8)
for name in ['Normal','Title','Heading 1','Heading 2']:
    style=doc.styles[name]
    style.font.name='Arial'; style.font.color.rgb=RGBColor(0,0,0)
    for border in list(style.element.iter(qn('w:pBdr'))):
        border.getparent().remove(border)
doc.styles['Normal'].font.size=Pt(10.5)
doc.styles['Normal'].paragraph_format.line_spacing=1.1
doc.styles['Normal'].paragraph_format.space_after=Pt(6)
doc.styles['Title'].font.size=Pt(22)
doc.styles['Heading 1'].font.size=Pt(16)
doc.styles['Heading 2'].font.size=Pt(12)
for name in ['Heading 1','Heading 2']:
    doc.styles[name].paragraph_format.space_before=Pt(10)
    doc.styles[name].paragraph_format.space_after=Pt(6)
    doc.styles[name].paragraph_format.keep_with_next=True
code=doc.styles.add_style('Command',1)
code.font.name='Consolas'; code.font.size=Pt(8.5)
code.paragraph_format.space_after=Pt(5)
code.paragraph_format.line_spacing=1.0
footer=sec.footer.paragraphs[0]; footer.alignment=2
r=footer.add_run(); field=OxmlElement('w:fldSimple'); field.set(qn('w:instr'),'PAGE'); r._r.addnext(field)
doc.core_properties.title='Лабораторная работа 9 Развертывание приложения проката автомобилей в Kubernetes'
doc.core_properties.subject='Изменения относительно lab8 и проверка работоспособности'
doc.core_properties.author=''

def p(text): doc.add_paragraph(text)
def h(text): doc.add_heading(text,2)
def cmd(text):
    for line in text.splitlines(): doc.add_paragraph(line,'Command')
def page(title): doc.add_page_break(); doc.add_heading(title,1)
def table(headers,rows,widths=None):
    t=doc.add_table(rows=1, cols=len(headers)); t.style='Light Shading Accent 1'
    for c,text in zip(t.rows[0].cells,headers): c.text=text
    repeat=OxmlElement('w:tblHeader'); t.rows[0]._tr.get_or_add_trPr().append(repeat)
    for row in rows:
        cells=t.add_row().cells
        for c,text in zip(cells,row):
            c.text=str(text)
            for para in c.paragraphs:
                para.paragraph_format.space_after=Pt(4)
                for run in para.runs: run.font.size=Pt(9)
    if widths:
        t.autofit=False
        for row in t.rows:
            for c,w in zip(row.cells,widths): c.width=Cm(w)

doc.add_paragraph('Лабораторная работа 9','Title')
doc.add_heading('Развертывание приложения проката автомобилей в Kubernetes',1)
p('Изменения относительно лабораторной работы 8 и проверка работоспособности')
p('Дата проверки 30 ноября 2026 года. Предметная область — прокат автомобилей. Реализация размещена в lab9/Lab01 и использует C# и .NET 8. Исходные файлы lab8 не изменены.')
h('Результат работы')
p('Подготовлены сервер, клиент, конфигурация Kubernetes, сценарии развертывания и экспериментов. Проверены сборка всего решения, 10 модульных проверок и 6 интеграционных сценариев с настоящей SQL Server. Дополнительные проверки подтвердили защиту от двойной аренды через два процесса и сохранение данных после замены процесса.')
p('Развертывание в Kubernetes выполнено и проверено в контексте docker-desktop на узле Ready версии v1.32.2. Успешны масштабирование 1 → 3 → 2 → 3, замена удаленного Pod с новым UID, изменение ConfigMap и исправление недоступного образа. Через внутрикластерный Service выполнены четыре набора по 6 проверок, через port-forward с компьютера — еще 6. Итоговое состояние — три готовых серверных Pod, SQL Server и подключенный PVC.')
h('Цель и архитектура')
p('Клиент передает строки JSON по TCP. ServerLibrary принимает соединения, RequestHandler проверяет запрос и вызывает Service. Service выполняет SQL-запросы и транзакции, публикует учебные события и записывает журнал. Данные автомобилей, клиентов и аренд находятся в SQL Server. Клиентское меню сохранено.')
cmd('Клиент → 127.0.0.1:15000 → port-forward → Pod сервера\nВ кластере → riot-server:5000 → подходящий Ready Pod\nPod сервера → rental-db:1433 → SQL Server → PVC')
p('Deployment управляет экземплярами сервера. Service выбирает их по метке app=riot-server. ConfigMap передает режим и порт, Secret — строку подключения. SQL Server вынесен в отдельный StatefulSet с постоянным томом.')
h('Содержание отчета')
p('Далее описаны все изменения исходников и инфраструктуры, фактические результаты тестирования, запуск клиента, ручные проверки операций, масштабирование, удаление Pod, ConfigMap, диагностика и сравнение Docker с Kubernetes.')

page('1 Перенос проекта и конфигурация сервера')
h('Основа из lab8')
p('Скопированы Client, Contracts, Server, Semaphore, Tests, решение Lab01.slnx, Dockerfile, Dockerfile.tests, compose.yaml, .env.example и файлы исключений. Не переносились bin, obj, .vs, локальный .env и старые отчеты. Это позволяет сдавать lab9 отдельно и не переносить пароль из окружения lab8. Semaphore сохранен как предыдущий вариант сервера, но Deployment запускает основной Server.')
h('Новый файл AppConfiguration')
p('Server/AppConfiguration.cs объединяет чтение переменных окружения. Load принимает необязательную функцию чтения: в рабочем процессе используется Environment.GetEnvironmentVariable, а в тестах — словарь. Поэтому unit-проверки не меняют глобальное окружение процесса.')
table(['Параметр','Поведение'],[
('APP_MODE','Непустое значение очищается от пробелов по краям; отсутствующее или пробельное значение дает default. Режим выводится в журнал.'),
('SERVER_PORT','По умолчанию 5000. Принимаются только целые значения 1..65535. Ошибка выявляется до инициализации БД.'),
('POD_NAME','В кластере приходит из metadata.name через Downward API. Локально используется имя компьютера.')],[4,13])
h('Изменения Program')
p('Server/Program.cs читает AppConfiguration и печатает строку [CONFIG] с режимом, именем экземпляра и портом. Существующая повторная попытка подключения к SQL Server сохранена: до 30 попыток с паузой две секунды, включая время самих подключений. После успешной инициализации запускается TCP listener.')
p('Для Ctrl+C и SIGTERM добавлен CancellationTokenSource. Сигнал завершения отменяет ожидание нового соединения и останавливает listener через существующий finally. Это не является гарантией завершения всех активных запросов: незавершенная SQL-транзакция при закрытии соединения откатывается, клиенту при разрыве может потребоваться повторное подключение.')
h('Журнал по экземплярам')
p('Service.LogProcessing теперь добавляет Instance к каждой записи. Это помогает сопоставлять запросы с Pod после масштабирования. Сообщения событий, фазы обработки, идентификаторы клиентов и потоки сохранены. Пароль и строка подключения в новую строку CONFIG не выводятся.')

page('2 Изменения работы с общими данными')
h('Одновременная инициализация')
p('Server/DatabaseHelper.cs получает эксклюзивную сессионную SQL-блокировку sp_getapplock в master с ресурсом Lab9Initialize. Пока один сервер создает базы, таблицы и начальные записи, остальные ждут. Тайм-аут блокировки составляет 60 секунд, CommandTimeout — 65 секунд. Отрицательный код результата считается ошибкой. Блокировка освобождается в finally.')
p('Блокировка нужна при масштабировании и rolling update: несколько Pod могут одновременно увидеть отсутствие таблиц или начальных данных. Проверки IF NOT EXISTS сами по себе не делают весь процесс инициализации атомарным. Повторная инициализация не удаляет существующие аренды. Сообщение об окончании изменено: готовность схем не объявляется полной идентичностью данных Primary и Replica.')
h('Изоляция локальной проверки')
p('Добавлена необязательная переменная RENTAL_DB_PREFIX. Значение по умолчанию RentalDb сохраняет прежние имена баз. Для проверки использовался префикс Lab9Verify20261130 в отдельном экземпляре LocalDB Lab9Verification. Разрешены латинская буква в начале, затем латинские буквы, цифры и подчеркивание, всего до 61 символа. Такая проверка исключает произвольную подстановку SQL в имя базы.')
h('Защита от двойной аренды')
p('В Server/Service.cs внутри транзакции, до INSERT аренды, выполняется условное резервирование автомобиля:')
cmd('UPDATE Cars SET IsAvailable=0\nWHERE Id=@id AND IsAvailable=1')
p('Успех допускается только при изменении одной строки. Если строка уже занята другим сервером, текущая транзакция откатывается и возвращается отказ. SQL Server блокирует конкурирующие изменения одной строки, поэтому даже два процесса после одновременного предварительного SELECT не могут оба создать аренду. Резервирование, INSERT аренды и фиксация состояния входят в одну транзакцию. Искусственная ошибка откатывает и резервирование.')
p('Существующий lock остается полезен внутри процесса, но не является межпроцессной защитой. Поздний прежний UPDATE Cars оставлен в той же транзакции и повторно устанавливает уже зарезервированное состояние. Авторитетная проверка доступности теперь находится в условном UPDATE.')
h('Границы сохраненных учебных механизмов')
p('Pub/Sub, управление Primary/Replica и пять узлов модели консенсуса сохранены. Их состояние локально для каждого процесса. Это не распределенный брокер и не реальный консенсус между Pod. Две базы находятся в одном SQL Server, а имитационная репликация не гарантирует согласованность идентификаторов после откатов. Основные проверки выполняются с Primary. Масштабирование сервера не устраняет эти ограничения.')

page('3 Файлы Kubernetes и контейнеры')
table(['Файл в k8s','Назначение'],[
('namespace.yaml','Namespace lab9 отделяет учебные ресурсы от других приложений.'),
('configmap.yaml','riot-config хранит APP_MODE=kubernetes и SERVER_PORT=5000.'),
('deployment.yaml','riot-server запускает одну реплику сервера из riot-server:lab9. Selector и метки Pod совпадают.'),
('service.yaml','ClusterIP riot-server принимает TCP 5000 и направляет его на именованный порт tcp контейнера, соответствующий 5000.'),
('database.yaml','Headless Service rental-db, StatefulSet rental-db с одной репликой SQL Server 2022 и PVC data размером 2 GiB.'),
('smoke-job.yaml','Job riot-smoke запускает образ riot-tests:lab9 и выполняет интеграционные запросы по DNS riot-server:5000.')],[4.5,12.5])
h('Передача параметров')
p('В Deployment APP_MODE и SERVER_PORT ссылаются на configMapKeyRef. RENTAL_DB_CONNECTION читается из Secret rental-db-secret, ключ connection. Пароль SQL Server берется из того же Secret, ключ password. POD_NAME берется из metadata.name. Пароль не находится в ConfigMap и не записан в YAML исходников.')
h('Готовность и обновления')
p('startupProbe допускает до 60 неудачных TCP-проверок с интервалом 5 секунд. readinessProbe проверяет порт каждые 5 секунд, livenessProbe — каждые 10 секунд с порогом 3. Поскольку сервер открывает listener после инициализации, startupProbe защищает от слишком ранних перезапусков. После старта TCP probes не проверяют SQL Server: работоспособность предметных операций подтверждается запросами.')
p('RollingUpdate использует maxSurge=1 и maxUnavailable=0. Во время обновления допустим временный дополнительный Pod. Запрос ресурсов сервера — 100m CPU и 128 MiB, лимит — 1 CPU и 512 MiB. SQL Server запрашивает 500m CPU и 2 GiB, лимит — 2 CPU и 3 GiB. Нехватка ресурсов или StorageClass может оставить Pod в Pending.')
h('Образы и хранение')
p('Dockerfile и Dockerfile.tests сохранены из lab8. Сервер по-прежнему собирается SDK .NET 8 и запускается на runtime .NET 8. Тег riot-server:lab9 отделяет новую сборку с измененным кодом. imagePullPolicy=IfNotPresent позволяет использовать локально загруженный образ. Minikube требует отдельного image load.')
p('PVC хранит файлы SQL отдельно от жизненного цикла Pod. fsGroup=10001 задает групповый доступ к тому для SQL Server. PVC не заменяет резервную копию. compose.yaml сохранен для сравнения с lab8. В .dockerignore добавлены .vs, DOCX, журналы и Python cache, чтобы они не попадали в контекст сборки.')

page('4 Фактическая проверка работоспособности')
p('Проверки выполнены 30 ноября 2026 года на Windows. Установлен .NET SDK 9.0.305, доступен runtime .NET 8. Приложение собрано для net8.0. Использовалась отдельная LocalDB Lab9Verification и отдельные базы с префиксом Lab9Verify20261130. Серверы принимали реальные TCP-запросы на 15000 и 15001.')
table(['Проверка','Наблюдаемый результат'],[
('Сборка Lab01.slnx','Все пять проектов собраны. Последний запуск: 0 ошибок и 0 предупреждений.'),
('Модульные проверки','10 PASS, 0 ошибок. Конфигурация, корректный запрос времени, валидация и недоступный сервер.'),
('Сетевые интеграционные проверки','6 PASS, 0 ошибок. Поиск, аренда и возврат; невалидный запрос; отсутствующий автомобиль; аренда и отмена; откат; 50 параллельных поисков.'),
('Нагрузка','50 параллельных запросов поиска успешно; в последнем прогоне 11 мс. Это время локальной проверки, а не измерение ускорения Kubernetes.'),
('Два процесса','При одновременной аренде Toyota Corolla успешен ровно один запрос. Возврат через второй процесс успешен.'),
('Замена процесса','Аренда Honda Civic сохранена после остановки и повторного запуска сервера; отмена через другой процесс успешна.'),
('Ошибки протокола','Поврежденный JSON дает INVALID_JSON, JSON null дает INVALID_REQUEST.'),
('Недоступный SQL endpoint','RequestHandler вернул DATABASE_UNAVAILABLE при соединении с недоступным TCP endpoint 127.0.0.1:1. Проверка без Kubernetes.'),
('Согласованность YAML','7 ресурсов разобраны; совпадают namespace, селекторы, порты, ключи ConfigMap, присутствует PVC.')],[5,12])
h('Где находятся доказательства')
p('Папка lab9/verification содержит build.log, unit.log, integration.log, local-results.json, local-run.log, db-down.log, server-15000.log, server-15001.log и manifests.log. Скрипт scripts/verify-local.py воспроизводит сетевую проверку; scripts/verify-manifests.py проверяет YAML локально. Тесты завершаются ненулевым кодом при ошибке.')
h('Статус проверки Kubernetes')
p('Kubernetes v1.32.2 в Docker Desktop работает, узел docker-desktop — Ready. PVC Bound использует StorageClass hostpath. Подтверждены 24 проверки через DNS и ClusterIP Service внутри кластера и 6 через локальный port-forward. Итоговый EndpointSlice содержит три готовые точки доступа, APP_MODE=kubernetes и правильный образ восстановлены. Факты и идентификаторы приведены в разделе 13 и файлах kubernetes-results.json, kubernetes-final.json; полный вывод — kubernetes-native.log.')

page('5 Ручная проверка среды и запуск')
h('Подготовка')
p('Все следующие команды выполняются из lab9/Lab01 в PowerShell. Нужны работающий Docker с Linux containers, Kubernetes Docker Desktop либо Minikube, kubectl и .NET SDK. Для SQL Server нужен x86-64. Выделите локальному кластеру около 6 GiB памяти и убедитесь, что включен стандартный StorageClass.')
cmd('docker info\nkubectl config get-contexts\nkubectl --context docker-desktop cluster-info\nkubectl --context docker-desktop get nodes\nkubectl --context docker-desktop get storageclass')
p('Ожидается успешный ответ Docker, существующий контекст, доступный API кластера, узел Ready и StorageClass с динамическим выделением томов. Если выбран Minikube, выполните minikube start --memory=6144 и заменяйте контекст на minikube. Не используйте случайный удаленный контекст.')
h('Развертывание')
cmd('./scripts/deploy.ps1 -Context docker-desktop')
p('Сценарий собирает riot-server:lab9 и riot-tests:lab9, создает namespace, запрашивает пароль SA, передает Secret в kubectl через stdin, применяет ConfigMap и БД, ожидает готовность StatefulSet, затем применяет сервер и Service. Используйте пароль длиной не менее 12 символов с буквами разного регистра, цифрой и специальным символом. Для Minikube сценарий дополнительно загружает оба образа.')
cmd('kubectl --context docker-desktop -n lab9 get deploy,pods,svc,pvc\nkubectl --context docker-desktop -n lab9 logs -l app=riot-server --prefix\nkubectl --context docker-desktop -n lab9 describe deployment riot-server')
p('Первоначально ожидается одна готовая серверная реплика и один Pod SQL Server. PVC должен быть Bound. В логах сервера должны присутствовать Application mode: kubernetes, имя экземпляра и сообщение о запуске порта 5000. При этом Running без готовности или успешный apply недостаточны для вывода о работоспособности.')
h('Подключение клиента')
p('В отдельном терминале оставьте работающим перенаправление:')
cmd('kubectl --context docker-desktop -n lab9 port-forward service/riot-server 15000:5000')
p('В другом терминале из lab9/Lab01:')
cmd("$env:SERVER_HOST='127.0.0.1'\n$env:SERVER_PORT='15000'\ndotnet run --project Client")
p('Ожидается сообщение об установленном подключении. localhost здесь — адрес локального port-forward. Сервер в Pod обращается к SQL по DNS rental-db, а не localhost.')

page('6 Ручная проверка операций предметной области')
p('Перед проверкой убедитесь, что Toyota Corolla, Honda Civic и Ford Focus не находятся в активной аренде. Начальные клиенты: Ivan Petrov и Anna Ivanova. Автоматические тесты рассчитаны на эти данные. Не запускайте ручные и автоматические аренды одновременно.')
table(['Шаг','Ввод и ожидаемый результат'],[
('Поиск','Меню 1, модель Toyota Corolla. Успешный ответ с автомобилем и IsAvailable=true.'),
('Создание аренды','Меню 2, Toyota Corolla, Ivan Petrov, 01.01.2027, 05.01.2027. Успех, сохраните RentalId из ответа.'),
('Проверка занятого автомобиля','Меню 1, Toyota Corolla. Успешный поиск, IsAvailable=false. Повторная аренда должна завершиться ошибкой.'),
('Возврат','Меню 5, полученный RentalId. Успех. Повторный поиск дает IsAvailable=true.'),
('Отмена','Создайте аренду Ford Focus, сохраните ее новый RentalId. Меню 6 с этим ID. Успех; повторная отмена дает RENTAL_NOT_FOUND.'),
('Невалидный запрос','Меню 1 с пустой моделью либо аренда с окончанием раньше начала. Ожидается INVALID_DATA.'),
('Отсутствующий автомобиль','Поиск модели Missing model дает CAR_NOT_FOUND.'),
('Откат','Меню 3, свободная Honda Civic и действительный клиент. Ожидается отказ. Поиск после ошибки по-прежнему дает IsAvailable=true.')],[4.5,12.5])
h('Контроль журналов')
cmd('kubectl --context docker-desktop -n lab9 logs -l app=riot-server --prefix --tail=150')
p('Сопоставьте START и END, операцию и Instance. Для аренды ожидается COMMIT SUCCESS, для искусственного сбоя — ROLLBACK. Идентификаторы аренд берите из фактических ответов: они не обязаны начинаться с 1 и могут содержать пропуски после откатов.')
h('Повторяемая проверка через Service')
cmd('dotnet run --project Tests -- integration')
p('Команда использует SERVER_HOST и SERVER_PORT из предыдущей страницы и работающий port-forward. Ожидается успешно 6, ошибок 0. Внутри кластера те же операции запускает Job riot-smoke через DNS riot-server и ClusterIP Service. Это позволяет проверить сетевой маршрут Service, который один локальный port-forward полностью не проверяет.')
p('Service дает стабильное имя и выбирает подходящие Pod по меткам. Клиенту не требуется знать их меняющиеся IP. Однако port-forward service выбирает один Pod для сеанса; TCP-клиент также остается на одном соединении. Отсутствие разных Instance в одном клиентском сеансе не означает неисправность балансировки.')

page('7 Масштабирование и восстановление Pod')
h('Изменение количества экземпляров')
cmd('kubectl --context docker-desktop -n lab9 scale deployment riot-server --replicas=3\nkubectl --context docker-desktop -n lab9 rollout status deployment/riot-server --timeout=180s\nkubectl --context docker-desktop -n lab9 get pods -l app=riot-server -o wide')
p('Ожидается три серверных Pod Ready. SQL Pod считайте отдельно по app=rental-db. Повторите поиск, аренду и возврат. Затем выполните scale с replicas=2, дождитесь двух серверных Pod и верните replicas=3. Количество Kubernetes Node при этом может оставаться равным одному.')
h('Удаление одного Pod')
cmd("$pods = kubectl --context docker-desktop -n lab9 get pods -l app=riot-server -o json | ConvertFrom-Json\n$victim = $pods.items[0].metadata.name\nkubectl --context docker-desktop -n lab9 delete pod $victim --wait=false\nkubectl --context docker-desktop -n lab9 get pods -l app=riot-server -w")
p('Сохраните имя и UID удаляемого Pod, немедленный снимок и итоговый список после восстановления. Новый Pod должен иметь другое имя и UID, после запуска стать Ready. Наблюдаемое количество сразу после удаления зависит от времени снимка: старый Pod может быть Terminating, а новый уже Pending или Running. Не записывайте заранее фиксированное фактическое число.')
p('Deployment задает spec.replicas, а ReplicaSet поддерживает соответствующее количество управляемых Pod. Поэтому контроллер создает замену. Удаление самого Deployment не является этим экспериментом. После восстановления повторите операции. Если port-forward был связан с удаленным Pod, перезапустите port-forward и подключите клиент заново.')
table(['Этап','Ожидается','Фактически в этой среде'],[
('Первый запуск','1 Ready сервер','1 Ready сервер'),('Увеличение','3 Ready сервера','3 Ready сервера'),
('Уменьшение','2 Ready сервера','2 Ready сервера'),('Возврат к трем','3 Ready сервера','3 Ready сервера'),
('Удаление Pod','Замена с новым UID','Новый UID подтвержден'),('После восстановления','3 Ready и успешные запросы','3 Ready, 6 проверок PASS')],[5.5,5,6.5])
h('Автоматизация эксперимента')
cmd('./scripts/experiments.ps1 -Context docker-desktop')
p('Сценарий проверяет готовность и число реплик, сохраняет имя удаленного Pod, дожидается его фактического удаления, проверяет новый UID и запускает внутрикластерные запросы. Журналы: verification/kubernetes-experiments.log и kubernetes-native.log. Наличие сценария не считается доказательством эксперимента до его выполнения.')

page('8 ConfigMap и намеренная ошибка развертывания')
h('Проверка параметра')
cmd('kubectl --context docker-desktop -n lab9 get configmap riot-config -o yaml\nkubectl --context docker-desktop -n lab9 get deployment riot-server -o yaml\nkubectl --context docker-desktop -n lab9 logs -l app=riot-server --prefix --tail=100')
p('Проверьте имя riot-config, наличие ключей APP_MODE и SERVER_PORT, ссылки configMapKeyRef в контейнере. Значение kubernetes-updated фактически получено из ConfigMap во всех трех новых Pod и подтверждено строками CONFIG. После восстановления ConfigMap и rolling restart во всех трех итоговых Pod проверено значение kubernetes.')
p('Для изменения отредактируйте APP_MODE в k8s/configmap.yaml на kubernetes-updated и выполните:')
cmd('kubectl --context docker-desktop apply -f k8s/configmap.yaml\nkubectl --context docker-desktop -n lab9 rollout restart deployment/riot-server\nkubectl --context docker-desktop -n lab9 rollout status deployment/riot-server --timeout=180s')
p('До пересоздания Pod переменная окружения старого процесса не изменится автоматически. После перезапуска проверьте новое значение в логах и выполните поиск, аренду и возврат. Затем восстановите значение kubernetes и повторите apply и rollout restart.')
h('Намеренно недоступный тег')
cmd('kubectl --context docker-desktop -n lab9 set image deployment/riot-server server=riot-server:missing-lab9\nkubectl --context docker-desktop -n lab9 get pods -l app=riot-server\nkubectl --context docker-desktop -n lab9 describe pod <имя нового Pod>\nkubectl --context docker-desktop -n lab9 get events --sort-by=.metadata.creationTimestamp')
p('Ожидается ErrImagePull или ImagePullBackOff и события о невозможности получить образ. Зафиксируйте фактическое сообщение. При maxUnavailable=0 старые рабочие Pod могут продолжать обслуживать клиентов, а обновление будет остановлено. Ошибка rollout не означает обязательную остановку всего приложения.')
h('Исправление и контроль')
cmd('kubectl --context docker-desktop -n lab9 set image deployment/riot-server server=riot-server:lab9\nkubectl --context docker-desktop -n lab9 rollout status deployment/riot-server --timeout=180s\nkubectl --context docker-desktop -n lab9 get pods -l app=riot-server')
p('Дождитесь трех готовых серверных Pod, убедитесь, что отсутствующий тег больше не используется, и повторите три предметные операции. Команда apply исходного deployment.yaml также исправит образ, но вернет replicas=1: при необходимости снова установите три. experiments.ps1 исправляет тег в finally и возвращает исходный ConfigMap, сохраняя три реплики.')

page('9 Диагностика и ограничения')
table(['Симптом','Что проверить и исправить'],[
('Кластер недоступен','docker info, config get-contexts, cluster-info. Запустить исправный Docker/Kubernetes, явно указать локальный контекст.'),
('Pod Pending','describe pod, события, requests/limits, get nodes, get pvc. Проверить память, CPU, StorageClass и Bound PVC.'),
('ErrImagePull или ImagePullBackOff','describe pod и имя образа. Исправить тег, собрать образ; для Minikube выполнить image load в нужный профиль.'),
('CrashLoopBackOff','logs Pod и logs Pod --previous, describe pod. Проверить порт, соединение БД и причину завершения.'),
('Service не видит серверы','Сравнить selector app=riot-server и labels Pod; проверить Ready и EndpointSlice.'),
('Нет соединения по порту','Сверить Service port=5000, targetPort=tcp и containerPort=5000. Проверить APP_MODE и SERVER_PORT отдельно.'),
('Не работает port-forward','Проверить занятость 15000, правильный namespace и Pod. После удаления выбранного Pod запустить перенаправление снова.'),
('Нет параметра ConfigMap','Проверить имя riot-config, ключ APP_MODE, namespace и configMapKeyRef. Для нового значения пересоздать Pod.'),
('CreateContainerConfigError','describe pod. Проверить Secret rental-db-secret и оба ключа; не выводить пароль в отчет.'),
('DATABASE_UNAVAILABLE','Проверить rental-db, SQL Pod, его logs, порт 1433, пароль и состояние PVC. После исправления повторить предметный запрос.'),
('Замена Pod не готова','Проверить новые события, образ, ресурсы, probes и зависимую БД. Сам факт создания Pod не подтверждает восстановление.')],[5.2,11.8])
h('Последовательность расследования')
p('Сначала сохраните наблюдаемое состояние и время, затем получите describe, события и журналы. Сопоставьте их с YAML и определите причину. Исправьте конфигурацию, дождитесь готовности и выполните контрольный запрос. Успешный kubectl apply означает прием конфигурации, а не успешную работу программы.')
h('Сохранность и отказоустойчивость')
p('Три Pod сервера не сохранят доступность при отказе единственной БД. Несколько Pod на одном компьютере также не защищают от отказа этого компьютера. PVC переживает замену SQL Pod при сохранении тома, но удаление namespace может удалить PVC и данные. Дополнительные Pod не всегда ускоряют работу: ограничениями остаются БД, блокировки, CPU и характер нагрузки.')

page('10 Тесты и сравнение с лабораторной работой 8')
h('Изменения тестового набора')
p('Tests/Program.cs сохраняет консольный тестовый runner lab8. В unit-набор добавлены значения конфигурации по умолчанию, чтение режима и Pod, пробельный режим, отклонение невалидных портов и корректный запрос времени. Сохранены неизвестная операция, пустая модель, неверные даты, некорректный ID и недоступный сервер. Итого 10 unit-проверок.')
p('В интеграционный набор добавлены отсутствующий автомобиль и создание с отменой и повторной отменой. Проверка предметной области использует настоящую БД: поиск, создание аренды, состояние автомобиля и возврат, откат и параллельный поиск. Отдельный режим db-unavailable-handler проверяет ожидаемый ответ при реальной ошибке SQL-соединения. Это интеграционная проверка обработчика с недоступной зависимостью, а не проверка Pod.')
p('scripts/verify-local.py запускает два процесса одновременно, проверяет поврежденный JSON, исключение двойной аренды, возврат через другой процесс и сохранность после замены процесса. Процессы завершаются в finally. scripts/verify-manifests.py проверяет согласованность семи YAML-ресурсов. Для него нужен PyYAML; для основных .NET-тестов Python не требуется.')
cmd('dotnet build Lab01.slnx\ndotnet run --project Tests\n# С подключенным сервером и правильным SERVER_PORT\ndotnet run --project Tests -- integration\n# Windows и отдельная LocalDB\npython scripts/verify-local.py')
p('dotnet test не запускает консольный runner. Успех подтверждается строкой с числом проверок и кодом выхода 0. Локальная повторная проверка требует свободных портов 15000 и 15001. Исходный сценарий LocalDB stop непригоден для имитации длительного отказа: подключение к LocalDB может запустить экземпляр автоматически; поэтому окончательный негативный тест использует недоступный SQL endpoint.')
table(['Аспект','Docker и Compose в lab8','Kubernetes в lab9'],[
('Описание запуска','Dockerfile и compose.yaml','Deployment, Service, StatefulSet, ConfigMap'),
('Доступ','Публикация 5000:5000','ClusterIP и локальный port-forward'),
('Масштабирование','Количество контейнеров задается отдельно','spec.replicas и команда scale'),
('Замена экземпляра','Зависит от restart policy контейнера','Deployment через ReplicaSet создает новый Pod'),
('Конфигурация','environment и .env','ConfigMap, Secret и Downward API'),
('Хранение','Именованный Docker volume','PersistentVolumeClaim'),
('Диагностика','docker logs и compose ps','get, describe, logs, events, rollout')],[3.5,6.7,6.8])
p('Docker собирает и запускает контейнеры. Kubernetes управляет желаемым состоянием workloads в кластере. Pod может включать несколько тесно связанных контейнеров; Node — рабочий узел, Cluster — среда из управляющих компонентов и узлов. Применение YAML описывает требуемое состояние, а фактический результат необходимо проверять.')

page('11 Повторение проверки и материалы для защиты')
h('Файлы сценариев')
p('scripts/deploy.ps1 выбирает явно указанный контекст, собирает образы, готовит Secret и применяет ресурсы в порядке зависимостей. Проверяет коды возврата внешних команд и ожидает rollout. scripts/experiments.ps1 выполняет масштабирование 1 → 3 → 2 → 3, замену Pod, проверку APP_MODE, ошибку тега и контрольные запросы через Job. Наблюдения сохраняются с помощью Start-Transcript.')
p('Во время тестов Kubernetes итоговый статус следует фиксировать только после сходимости: готовые и обновленные реплики должны совпадать с ожидаемым количеством. При rolling update и завершении старых экземпляров количество Pod может временно отличаться. Перед каждым Job предыдущий Job удаляется, чтобы повторное применение действительно запустило новый набор запросов.')
h('Что показать при защите')
p('Покажите схему клиент → Service → сервер → SQL, Dockerfile, ConfigMap, Deployment и Service. Объясните совпадение selector и labels, связь port и targetPort, назначение probes, постоянного тома и Secret. Продемонстрируйте поиск, аренду и возврат, затем три, два и снова три экземпляра. Сохраните имена и UID до и после удаления Pod.')
p('Отдельно покажите строку CONFIG после изменения APP_MODE и restart, события при отсутствующем теге и успешный запрос после исправления. Все эти эксперименты фактически выполнены в локальном Kubernetes. Для повторения используйте сохраненные журналы и сценарии; работоспособность подтверждается ответами клиента и готовностью ресурсов.')
h('Полезные команды наблюдения')
cmd('kubectl --context docker-desktop -n lab9 get deploy,pods,svc,pvc\nkubectl --context docker-desktop -n lab9 get endpointslices\nkubectl --context docker-desktop -n lab9 describe pod <имя>\nkubectl --context docker-desktop -n lab9 logs <имя> --previous\nkubectl --context docker-desktop -n lab9 get events --sort-by=.metadata.creationTimestamp')
h('Источники для команд и объяснений')
p('Методические требования взяты из файла lab9/ЛР_9_РиОТ.docx. Исходная архитектура и тесты взяты из lab8/Lab01. Уточнения о ConfigMap и port-forward сверены с официальной документацией Kubernetes.')
p('ConfigMaps и обновление переменных окружения\nhttps://kubernetes.io/docs/concepts/configuration/configmap/')
p('Передача ConfigMap в контейнер\nhttps://kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/')
p('Поведение kubectl port-forward\nhttps://kubernetes.io/docs/reference/kubectl/generated/kubectl_port-forward/')
p('Подтверждена работоспособность C# приложения, SQL-операций, локальных многопроцессных сценариев, Linux-контейнеров и развертывания в Kubernetes. Кластер оставлен в рабочем состоянии с тремя серверными Pod и исходным APP_MODE=kubernetes.')

page('12 Повторная проверка и включение Kubernetes')
h('Проверка контейнеров')
p('Добавлен scripts/verify-docker.ps1. Он создает временную сеть, запускает SQL Server и сервер приложения с паролем в памяти, выполняет 6 интеграционных сценариев, останавливает SQL, проверяет DATABASE_UNAVAILABLE, запускает SQL, дожидается готовности и повторяет 6 сценариев. По завершении удаляет только созданные тестовые контейнеры и сеть. Вывод сохранен в docker-check-results.log, журналы компонентов — в docker-server.log и docker-database.log.')
p('Первый прогон выявил преждевременный старт тестов после запуска SQL: открытый порт и доступная master еще не означают готовность базы проката и подключений сервера. В Tests добавлен режим ready, проверяющий успешный SearchCar с повторными попытками. После исправления два последовательных прогона контейнерного сценария прошли полностью.')
p('В experiments.ps1 добавлено ожидание фактического удаления выбранного Pod, проверка APP_MODE в каждом новом Pod и отдельная запись вывода kubectl. В verify-local.py журнал дописывается после перезапуска процесса и больше не теряет первую часть проверки.')
h('Выделение памяти WSL')
p('В файле %USERPROFILE%\\.wslconfig задайте memory=8GB в разделе [wsl2], сохранив остальные настройки. Если файла нет, создайте его без расширения txt. Затем сохраните работу в Ubuntu и других WSL-дистрибутивах, полностью завершите Docker Desktop и выполните wsl --shutdown. Команда остановит все WSL-дистрибутивы. Снова запустите Docker Desktop.')
cmd('[wsl2]\nmemory=8GB')
h('Включение и проверка кластера')
p('Docker Desktop → Settings → Kubernetes → Enable Kubernetes → Apply или Apply & Restart. Если предлагается выбор, используйте kubeadm с одним узлом. Дождитесь состояния Kubernetes Running и выполните:')
cmd('kubectl config get-contexts\nkubectl --context docker-desktop get nodes\nkubectl --context docker-desktop get storageclass')
p('Ожидается контекст docker-desktop, узел Ready и доступный StorageClass. Затем из lab9/Lab01 выполните:')
cmd('./scripts/deploy.ps1 -Context docker-desktop\n./scripts/experiments.ps1 -Context docker-desktop')
p('При первом развертывании задайте сложный пароль SA длиной от 12 символов. При повторном запуске deploy.ps1 сохраняет существующий Secret, поскольку файлы SQL уже используют прежний пароль. Для выполненного запуска пароль автоматически сгенерирован и передан в параметре SqlPassword как SecureString. Инструкция по памяти: https://learn.microsoft.com/en-us/windows/wsl/wsl-config.')

page('13 Фактические эксперименты Kubernetes')
table(['Параметр','Подтвержденное значение'],[
('Среда',f"Docker Desktop Kubernetes {FINAL['kubernetesVersion']}, узел {FINAL['node']} Ready"),
('Service',f"{FINAL['service']} ClusterIP {FINAL['serviceIP']}, TCP {FINAL['servicePort']}, targetPort {FINAL['targetPort']}"),
('Итоговое состояние',f"{FINAL['readyReplicas']} Ready серверных Pod, {FINAL['readyEndpoints']} готовых EndpointSlice endpoints, образ {FINAL['image']}"),
('Хранилище',f"PVC data-rental-db-0 {FINAL['pvcStatus']}, 2 GiB, StorageClass {FINAL['storageClass']}"),
('Конфигурация',f"ConfigMap riot-config, APP_MODE={FINAL['appMode']}; значение подтверждено в каждом итоговом Pod")],[4.5,12.5])
h('Удаление и восстановление Pod')
p(f"Удален {REPLACEMENT['deleted']} с UID {REPLACEMENT['deletedUID']}. Сразу после команды наблюдались два работающих Pod, удаляемый Terminating и новая замена Pending. После завершения удаления и запуска замены снова готовы три экземпляра.")
p(f"Создан {REPLACEMENT['newPod']} с новым UID {REPLACEMENT['newUID']}. Контрольные операции через Service успешны. Последующие rolling update создали итоговые Pod с другими именами, что является нормальным поведением Deployment.")
h('ConfigMap и ошибка образа')
p('APP_MODE=kubernetes-updated подтвержден в трех Pod после перезапуска. В первом прогоне обнаружена неточность сценария: он проверял также старый завершающийся Pod со старой конфигурацией. Проверка исправлена: рассматриваются Pod без deletionTimestamp. Повторный полный прогон завершился успешно.')
p(f"Для {BAD_IMAGE['pod']} с образом riot-server:missing-lab9 зафиксирован {BAD_IMAGE['reason']}; события также содержат ImagePullBackOff и pull access denied. После возврата riot-server:lab9 восстановлены три готовых экземпляра и успешные запросы. ConfigMap затем возвращен к kubernetes.")
h('Контрольные запросы и сценарии')
p('Внутрикластерный Job выполнил 6 проверок при одной реплике, 6 при трех, 6 после замены Pod и 6 после исправления образа. Еще 6 проверок выполнены с компьютера через port-forward после восстановления исходного ConfigMap. Все наборы завершились с нулем ошибок. Локальный сеанс port-forward после проверки остановлен; серверные ресурсы оставлены работающими.')
p('Добавлен scripts/verify-service.ps1 для автоматической проверки локального доступа. В deploy.ps1 исправлена передача списка ресурсов одной строкой и повторное использование SQL Secret. В experiments.ps1 результаты этапов, UID и ошибка образа сохраняются в kubernetes-results.json. Итоговые состояния и строки CONFIG — в kubernetes-final.json.')

out=ROOT/'ЛР9_Изменения_и_проверка.docx'
doc.save(out)
print(out)
