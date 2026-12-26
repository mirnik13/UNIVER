from pathlib import Path
from copy import deepcopy
from lxml import etree as E
from docx import Document
from docx.shared import Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from PIL import Image
import zipfile,hashlib,json
root=Path.cwd(); work=root/'lab10'/'.report_work'; ref=root/'lab9'/'Lab09.docx'; final=root/'lab10'/'Lab10.docx'
W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';ns={'w':W}
q=lambda n:'{'+W+'}'+n
z=zipfile.ZipFile(ref); tree=E.fromstring(z.read('word/document.xml')); body=tree.find(q('body')); paras=body.findall(q('p')); source=Document(ref)
inv={n:hashlib.sha256(z.read(n)).hexdigest() for n in z.namelist()}
contract=f'''# Report template contract
Reference: {ref}
SHA256: {hashlib.sha256(ref.read_bytes()).hexdigest()}
Reference render: reference.pdf, 11 pages inspected. One A4 portrait section, exact sectPr preserved: margins top 1138, bottom 851, left 1310, right 562 twips. Different first page; original footer and PAGE fields retained.
Typography: template Normal 14pt, original theme and direct formatting preserved. Title elements p[0:27] retained; p[11] number and p[12] topic edited. Introduction p28 centered bold with 18pt before/after; goal p29 with bold prefix; numbered tasks p33-35. Main heading p37 uses native numbering, subsections p38; body p40 uses justified 14pt. Figure caption p43 centered 14pt, spacing before/after 14pt. Conclusion heading p80 centered.
Slots: document.xml body paragraphs from p27 onward replaced by introduction, three task subsections, nine screenshots in source order, conclusion. Existing laboratory 9 tables and figure components in this editable body removed. Clone paragraph and run properties for added components. Native inline figures scaled proportionally to fit usable page area; keep image with caption. Major sections start on new page as reference. No control-question section in reference, so retain its section structure.
Preserve-only: every package part except document.xml and its relationships. Original media retained. New media and image relationships appended. Section XML, styles, numbering, theme, footer, title paragraphs excluding the two edit slots must be unchanged. Source DOCX remains unchanged. No source code supplied by user, so describe operations and observed results without invented listings. Universal XML run confirmed; JSON choice visible but successful JSON run not evidenced.
Render: native Word export because bundled LibreOffice unavailable on Windows. Inspect all final pages.
'''
(work/'artifact.md').write_text(contract,encoding='utf-8');(work/'baseline.json').write_text(json.dumps(inv,indent=2),encoding='utf-8')
# Preserve source title paragraphs and section.
sect=deepcopy(body.find(q('sectPr')))
for c in list(body):body.remove(c)
for p in paras[:27]:body.append(deepcopy(p))
body[11].xpath('.//w:t',namespaces=ns)[-1].text='10'
body[12].xpath('.//w:t',namespaces=ns)[0].text='Загрузка данных из внешних источников'

def para(idx,text,break_before=False,keep=False):
 p=deepcopy(paras[idx]); rpr=deepcopy(p.find(q('r')).find(q('rPr'))) if p.find(q('r')) is not None and p.find(q('r')).find(q('rPr')) is not None else None
 for c in list(p):
  if c.tag!=q('pPr'):p.remove(c)
 ppr=p.find(q('pPr'))
 if ppr is None:ppr=E.SubElement(p,q('pPr'))
 for n in ['pageBreakBefore','keepNext']:
  if n=='pageBreakBefore' and break_before or n=='keepNext' and keep:E.SubElement(ppr,q(n))
 r=E.SubElement(p,q('r'))
 if rpr is not None:r.append(rpr)
 E.SubElement(r,q('t')).text=text
 body.append(p);return p

def text(s):
 p=para(40,s)
 return p

def heading(s,first=False):return para(38,s,first,True)

def figure(n,caption,width=13,maxheight=12):
 path=Path(json.loads((work/'images.json').read_text(encoding='utf-8'))[n-1]); im=Image.open(path); width=min(width,maxheight*im.width/im.height)
 tmp=Document(); p=tmp.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.keep_with_next=True;p.paragraph_format.space_before=Cm(.25);p.paragraph_format.space_after=Cm(0);p.add_run().add_picture(str(path),width=Cm(width))
 el=deepcopy(p._p)
 for b in el.xpath('.//a:blip'):b.set('{'+R+'}embed',f'rIdLab10Image{n}')
 for b in el.xpath('.//wp:docPr'):b.set('id',str(100+n));b.set('name',f'ЛР10 Рисунок 1.{n}');b.set('descr',caption)
 body.append(el)
 cap=para(43,f'Рисунок 1.{n} – {caption}')
 return path

para(28,'Введение',True,True)
p=para(29,'Цель работы: освоить механизмы импорта данных в «1С:Предприятие 8» из внешних файлов Excel и XML, а также принципы универсальной загрузки XML/JSON.')
# Keep source bold label, regular goal text.
r=p.find(q('r'));r.find(q('t')).text='Цель работы: ';r.find(q('t')).set('{http://www.w3.org/XML/1998/namespace}space','preserve');rr=deepcopy(r);rr.find(q('t')).text='освоить механизмы импорта данных в «1С:Предприятие 8» из внешних файлов Excel и XML, а также принципы универсальной загрузки XML/JSON.'
for b in rr.xpath('./w:rPr/w:b',namespaces=ns):b.set(q('val'),'0')
p.append(rr)
para(31,'Задачи:')
for s in ['Подготовить файл Excel с номенклатурой и создать внешнюю обработку для загрузки данных с выводом протокола.','Создать обработку импорта контрагентов из XML и проверить добавление записей в справочник.','Разработать форму универсальной загрузки с выбором XML/JSON, предварительным просмотром, записью данных и возможностью отказа от загрузки.']:
 para(33,s)
para(37,'Ход работы',True,True)
heading('1.1 Импорт номенклатуры из Excel')
text('Для загрузки номенклатуры был подготовлен файл «Номенклатура.xlsx». Таблица содержит четыре колонки: «Код», «Наименование», «Единица измерения» и «Цена». В файл внесены товары Т-001 «Шарики» с ценой 500, Т-002 «Гирлянды» с ценой 1200 и Т-003 «Игрушки» с ценой 2500. Для всех позиций указана единица измерения «шт». Исходные данные представлены на рисунке 1.1.')
figure(1,'Исходный файл номенклатуры в Excel',12,9)
text('В конфигураторе создана внешняя обработка «ЗагрузкаНоменклатурыИзExcel». Для хранения пути к источнику добавлен реквизит «ИмяФайла». Структура обработки представлена на рисунке 1.2.')
figure(2,'Внешняя обработка «ЗагрузкаНоменклатурыИзExcel»',8.5,9.5)
text('На форме обработки размещены поле имени файла, команда «ВыполнитьЗагрузку» и табличный документ «Протокол». Пользователь указывает путь к файлу и запускает загрузку командой формы. Настройка элементов формы показана на рисунке 1.3.')
figure(3,'Форма обработки импорта номенклатуры',12,11)
text('Загрузка предусматривает чтение строк после заголовка, проверку кода и сопоставление номенклатуры по коду. При отсутствии элемента создаётся новая запись; для существующего элемента обновляются данные. Результат обработки каждой строки выводится в протокол с колонками «Код», «Наименование» и «Статус».')
text('В пользовательском режиме выполнена загрузка подготовленного файла. Все три позиции получили статус «Добавлен». Итог протокола: добавлено 3, обновлено 0, ошибок 0. Результат представлен на рисунке 1.4.')
figure(4,'Протокол загрузки трёх товаров из Excel',16,10)
heading('1.2 Импорт контрагентов из XML',True)
text('Для импорта контрагентов создана внешняя обработка «ЗагрузкаКонтрагентовИзXML» с реквизитом «ИмяФайла». XML-источник содержит сведения о контрагентах, включая код, наименование, ИНН и КПП. Структура обработки показана на рисунке 1.5.')
figure(5,'Внешняя обработка «ЗагрузкаКонтрагентовИзXML»',8.2,9.5)
text('На форме размещены поле пути к XML-файлу, команда «ВыполнитьЗагрузку» и область протокола. Такое построение формы позволяет выбрать источник, выполнить импорт и сразу просмотреть результат. Настройка формы представлена на рисунке 1.6.')
figure(6,'Настройка формы импорта контрагентов',8.2,10)
text('При последовательном чтении XML выделяются элементы «Контрагент» и их реквизиты. Код используется для сопоставления с существующими элементами справочника: новая запись добавляется, а найденная обновляется. Протокол отражает результат обработки каждой записи и итоговое количество добавленных, обновлённых и пропущенных элементов.')
text('После выполнения загрузки в протоколе отображены контрагенты с кодами 000001 и 000002: ООО «Ромашка» и ЗАО «Берёзка». Обе записи получили статус «Добавлен». Итог: добавлено 2, обновлено 0, пропущено 0. Результат импорта показан на рисунке 1.7.')
figure(7,'Протокол загрузки двух контрагентов из XML',16,9)
heading('1.3 Универсальная обработка загрузки XML/JSON',True)
text('В дополнительном задании создана форма «Универсальная загрузка». На ней предусмотрены поле имени файла, выбор формата XML или JSON, таблица предпросмотра и протокол. Для управления процессом добавлены команды «Предпросмотр», «Загрузить в базу» и «Отказаться». Структура формы представлена на рисунке 1.8.')
figure(8,'Форма универсальной обработки с выбором XML/JSON',11,12.5)
text('Предварительный просмотр позволяет проверить содержимое файла до записи в информационную базу. В таблице отображаются код, наименование и дополнительные поля источника. После проверки пользователь может выполнить загрузку либо отказаться от неё.')
text('Работа универсальной обработки проверена на XML-файле контрагентов. В таблице предпросмотра отображены ООО «Ромашка» и ЗАО «Берёзка» с их кодами и ИНН. Поскольку записи уже были добавлены на предыдущем этапе, повторная загрузка присвоила обеим строкам статус «Обновлён». Итог: добавлено 0, обновлено 2, ошибок 0. Предпросмотр и протокол показаны на рисунке 1.9.')
figure(9,'Предпросмотр данных, обновление записей и отмена загрузки',15,13)
text('Также проверена команда отказа: в области сообщений выведено «Загрузка отменена пользователем». В форме предусмотрен выбор JSON для загрузки номенклатуры; на представленном результате продемонстрирован сценарий работы с XML.')
para(80,'Заключение',True,True)
text('В ходе выполнения лабораторной работы № 10 были освоены приёмы загрузки данных из внешних файлов в среде «1С:Предприятие 8». Подготовлен Excel-файл с номенклатурой, созданы внешние обработки импорта номенклатуры и контрагентов, а также форма универсальной загрузки с выбором XML/JSON и предварительным просмотром данных.')
text('Практическая проверка подтвердила добавление трёх товаров из Excel и двух контрагентов из XML. При повторном импорте через универсальную обработку два существующих контрагента были обновлены без ошибок. Протоколы позволили проконтролировать результаты обработки записей, а команда отказа — отменить загрузку.')
text('Полученные навыки позволяют организовать перенос данных во внешних форматах в информационную базу, сопоставлять записи по коду и проверять результат импорта с помощью протокола.')
body.append(sect)
rels=E.fromstring(z.read('word/_rels/document.xml.rels'));REL='http://schemas.openxmlformats.org/package/2006/relationships';added={}
imgs=json.loads((work/'images.json').read_text(encoding='utf-8'))
for n,path in enumerate(imgs,1):
 path=Path(path);name=f'lab10_image_{n:02d}{path.suffix}';E.SubElement(rels,'{'+REL+'}Relationship',Id=f'rIdLab10Image{n}',Type=R+'/image',Target='media/'+name);added['word/media/'+name]=path.read_bytes()
changes={'word/document.xml':E.tostring(tree,xml_declaration=True,encoding='UTF-8',standalone=True),'word/_rels/document.xml.rels':E.tostring(rels,xml_declaration=True,encoding='UTF-8',standalone=True)}
with zipfile.ZipFile(final,'w',zipfile.ZIP_DEFLATED) as out:
 for info in z.infolist():out.writestr(info,changes.get(info.filename,z.read(info.filename)))
 for n,b in added.items():out.writestr(n,b)
with zipfile.ZipFile(final) as out:
 assert all(hashlib.sha256(out.read(n)).hexdigest()==v for n,v in inv.items() if n not in changes)
assert hashlib.sha256(ref.read_bytes()).hexdigest() in contract
print(final)
print('Images',len(Document(final).inline_shapes))
