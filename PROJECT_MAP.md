# Планнер — карта проекта

Читай этот файл первым. Весь код приложения — в `www/js/*.js`; **не открывай файлы целиком**, а ищи `grep -n "имя" www/js/*.js` и смотри только нужный кусок.

## Как устроено
- Обычные (не модульные) скрипты, **общая глобальная область**: функции и переменные видны из любого файла. Порядок `<script>` в `www/index.html` важен — файлы грузятся по номерам.
- Новые возможности добавлялись «слоями» (v3, v4, … v15, потом p2…p13): позднейший файл может **переопределить или обернуть** функцию из раннего (`const _o=render; render=function(){…_o()…}`). Поэтому при правке функции сначала `grep -n "function имя\|имя=" www/js/*.js` — найди ВСЕ места, и поменяй тот, что грузится последним.
- Состояние: `S` (сохраняется в `localStorage['pl']` через `save()`), `ui` (временное, не сохраняется). Вложения/фото/видео — IndexedDB `plf` и файлы приложения на телефоне (Capacitor Filesystem).
- Клики: делегирование через `data-a="действие:аргументы"` и обработчики «действия/клики» в нескольких файлах.
- Стили: базовые в `www/css/base.css`; остальные вставляются из JS через `document.head.insertAdjacentHTML('beforeend','<style>…')` рядом с кодом своей функции.
- Тема всегда тёмная, интернет нужен только для будущего ИИ-чата (сейчас отменён).

## Сборка
- Push в GitHub → `.github/workflows/build.yml` собирает APK (Capacitor 6, `appId com.planner.mobile`, постоянный `debug.keystore`, `versionCode` = номер запуска).
- Проверка перед отправкой: `node tools/check.js` (синтаксис каждого файла, совпадение списка `<script>`, дубли функций). Без зависимостей.
- После правок, меняющих набор функций: `node tools/build-map.js` — обновляет индекс ниже.

## Правила правок (чтобы тратить мало токенов)
1. `grep -n` → `view` с диапазоном строк → точечная замена (`str_replace`). Файлы целиком не переписывать и не выводить.
2. Мелкая правка = один файл. Новая крупная возможность = новый файл `www/js/NN-имя.js` в конец + строка `<script>` в `index.html` (до `</body>`).
3. Не пересобирать и не присылать весь zip ради мелочи — только изменённые файлы или патч.
4. Логику не «улучшать» между делом: правим только то, о чём просили.
5. После правки — `node tools/check.js`.

## Индекс файлов (генерируется)
<!-- INDEX:START -->
### js/01-core.js (166 стр., 26 КБ)
Разделы: IndexedDB for attachments · ICS parser · views · actions
Функции: save, toast, ymd, col, parseICS, extra, note, remind, pomoCard, widgets, weekV, edForm, search, resH, home, sched, hwView, hwForm, blk, more, render

### js/02-files-hw-notes.js (87 стр., 16 КБ)
Разделы: v3: files, hw card, notes pro
Функции: addFiles, viewF, hydrate, hwDet, filesV, tplV, nlist, notes, lpick, nb, ned, rec, exportAll

### js/03-native.js (20 стр., 4 КБ)
Разделы: v4: in-app confirm, native notifications/share, load widget
Функции: ask, togN, testN, shareF, loadW

### js/04-android.js (11 стр., 2 КБ)
Разделы: v5: android polish
Функции: fscan, autoUpd

### js/05-tracker-hw.js (79 стр., 14 КБ)
Разделы: v7: Трекер, правка ДЗ, автодедлайн, анимации · HW: auto deadline + edit · actions
Функции: gapTime, flameCheck, streak, celebrate, trkV, tkForm, trkNotifs, nearPZ, autoDue, syncDue, hwEditV

### js/06-stats-focus.js (85 стр., 17 КБ)
Разделы: v8: графон + этап 2 · быстрое добавление ДЗ · статистика · палитра, фокус, свайпы, рипл · действия v8
Функции: sumTxt, topx, qparse, maxSt, statV, dgV, palette, focusMode

### js/07-docx.js (30 стр., 6 КБ)
Разделы: v9: docx, ярлыки иконки
Функции: zipStore, druns, buildDocx, saveBlob

### js/08-tests-cards-workouts.js (149 стр., 32 КБ)
Разделы: v10: тесты, карточки, тренировки, таймер, заметки-док · ТЕСТЫ · КАРТОЧКИ · ТРЕНИРОВКИ · ТАЙМЕР · ЗАМЕТКИ: док · действия
Функции: conf, qzParse, qList, quizV, qbind, qRes, parseCards, dkList, cardsV, parseWk, wkV, wkAdv, wkTick, tmNative, timerCard, alarmOn, tmTick

### js/09-themes-shop.js (78 стр., 18 КБ)
Разделы: v11: темы, звуки, магазин · звук · монеты · иконки темы · курсы · экраны
Функции: applyTheme, holiday, pickTheme, tone, sfx, ambOn, icons, thmV, shopV

### js/10-themes-random.js (63 стр., 13 КБ)
Разделы: v12: глубокие темы + рандомайзер · РАНДОМАЙЗЕР
Функции: wheelSvg, rndV, rollTo, spin

### js/11-notes-notion.js (75 стр., 15 КБ)
Разделы: v13: заметки как в Notion · позиция курсора и ссылки внутри текста · действия
Функции: rngAt, insMention, insLink

### js/12-workouts.js (64 стр., 14 КБ)
Разделы: v14: тренировки по образцу
Функции: wkStats, beginEx, wkBegin, wkFin, runV, dayPage, pgPage

### js/13-notes-nested.js (38 стр., 7 КБ)
Разделы: v15: Notion — вложенные блоки, колонки, импорт/экспорт, категории · редактирование вложенных блоков
Функции: leaf, nbn, nEnter, nBack, askText

### js/14-notion-import.js (49 стр., 12 КБ)
Разделы: zip + Notion HTML
Функции: inflateRaw, readZip, resolveP, importNotion, cacheImages, getBlob, exportNotion

### js/15-notes-list.js (26 стр., 4 КБ)
Разделы: список заметок: категории, скрытые, Notion
Функции: —

### js/16-notes-panel-flame.js (79 стр., 12 КБ)
Разделы: огонёк: дни → недели → месяцы · корзина · панель · Enter: новый блок или перенос строки
Функции: heat, undo, desc, trH, panel, apply, upd

### js/17-files-write.js (23 стр., 4 КБ)
Функции: writeBlob

### js/18-multiselect-blocks.js (45 стр., 8 КБ)
Разделы: какой именно элемент «является» блоком: свой собственный, а не ближайший родительский (иначе тянется вся колонка/спойлер) · выбор нескольких блоков
Функции: bEl, locate, move, bar, ap, act, handles

### js/19-subjects-srs.js (57 стр., 9 КБ)
Разделы: страницы предметов · повторение карточек · клики · обёртки · ссылки на предметы в заметках
Функции: sjList, sjPage, srV, srRate

### js/20-boards-gestures.js (132 стр., 23 КБ)
Разделы: жесты · список досок · заметки: блок «Доска», ссылка из блока
Функции: bb, edge, ob, ln, draw, hs, openB, closeB, inside, shift, mod, edit, refPick, openRef, act, al, tpl, svgStr, exp, bind, thumb, bdList

### js/21-book-versions-now.js (112 стр., 27 КБ)
Разделы: экспорт книги · версии · режим сочинения · копилка искр · граф · Эхо · живые блоки · Главная: «Сейчас» · одна строка · выпуск недели · клики · обёртки
Функции: fl, chapters, M, cover, fb2, epub, put, build, snapV, spV, scan, gv, echo0, cands, rise0, core, parse, noteBy, qrun, issue

### js/22-widgets-more-study.js (100 стр., 20 КБ)
Разделы: перетаскивание виджетов · Ещё · Учёба · настройки · свайпы · видео в заметках · общий render
Функции: parts, nw, moveW, MP, M, gfill, hyd, post

### js/23-quote-graph-zoom.js (39 стр., 8 КБ)
Разделы: видео-файлы из «📎 Файл» играют внутри заметки · цитата, вложенное добавление блоков · граф: масштаб, перемещение, выбор
Функции: mod, hyd, gx

### js/24-warm-pack.js (115 стр., 31 КБ)
Разделы: звук · лампа · искры и гирлянда · открытка дня · трекер дня · полка · сезоны · голос · удаление фото/файлов, вставка внутри спойлера · клики · render
Функции: tone, nbuf, burst, sfx, amStart, lamp, sparks, garland, pcText0, postcard, pcSave, addPhotos, moodDay, moodYear, moodStat, feed, photoWidget, shelfV, seaKind, seaInit, warm

### js/25-finance.js (101 стр., 27 КБ)
Разделы: строки · импорт · события · виджеты и факты
Функции: init, calc, setP, tot, mkWeek, applySc, cur, listH, weekV, monthV, pricesV, editV, pScen, pPrices, M, impM, plM

### js/26-tracker-unified-backup.js (58 стр., 11 КБ)
Разделы: карточки и тесты, тренировка дня · единый «Трекер»: привычки, настроение, цели, тренировки · рычаг у всех блоков · плашка форматирования при выделении (как в Telegram) · экономия заряда, резервная копия · общий render
Функции: sameDay, nextW, wkCard, ceOf, showSb, zread, bkOut, bkIn

### js/27-planer.js (97 стр., 11 КБ)
Разделы: Планёр: задачи, медали, ссылки на подприложения · вкладка «plan» и вставки в главную / расписание / Ещё
Функции: wkNext, openLink, card, form, readForm, planV, mini

### js/28-export-fix.js (20 стр., 2 КБ)
Разделы: Экспорт JSON: все фото/файлы вместе с данными; импорт без потерь
Функции: collect, getB

### js/29-motion.js (15 стр., 1 КБ)
Разделы: Плавные анимации: только opacity/transform, выключаются в «экономии заряда» · вход экранов теперь делает 34-alive.js
Функции: enter

### js/30-no-columns.js (33 стр., 3 КБ)
Разделы: на всякий случай: при каждом открытии заметки проверяем, нет ли в ней колонок
Функции: flat, walk, put, backup, mig

### js/31-tracker-links.js (51 стр., 4 КБ)
Разделы: форма: блок «Привязать» перед кнопками · тап по задаче с привязкой — переход
Функции: objs, clickHidden, tkOpen

### js/32-schedule-slots.js (51 стр., 6 КБ)
Функции: bells, slotsOf, slotHTML, taskHTML

### js/33-board-embed.js (53 стр., 5 КБ)
Разделы: интерактив окна · тап по окну — активировать; кнопки − ＋ ⌂ · вставка доски в заметку
Функции: base, zoom, scaleOf, sheet, insert

### js/34-alive.js (57 стр., 5 КБ)
Разделы: «Живое» приложение: заметные, но дешёвые анимации (только transform/opacity). Выключаются в «экономии заряда». · фон: медленное северное сияние · нажатия и появление · огонёк дышит · текущая задача в трекере: пульс · отметка выполнения · нижнее меню: светящаяся полоска активной вкладки · всплывашки и окна
Функции: enter, flames

### js/35-update-pack.js (109 стр., 13 КБ)
Разделы: Обновление: шаблоны заметок · ДЗ с пары · автокопии · настройка главной и оформления · ШАБЛОНЫ ЗАМЕТОК · ДЗ С ПАРЫ · АВТОКОПИИ · ГЛАВНАЯ: порядок · скрытие · размер · оформление · оформление: акцент и время суток · обёртка рендера
Функции: putBlocks, autoBak, runAuto, dueAuto, moreCards, kids, homeApply, theme

<!-- INDEX:END -->

### js/36-periods.js (≈130 стр.)
Режимы «Неделя / Месяц / Год» в подприложении «Настроение» (ui.tab=='mood', ui.mv = week|month|yr). Обёртка render: после 24-warm-pack заменяет полоску режимов (День · Неделя · Месяц · Год · Итоги) и рисует periodV(k). Данные — те же задачи S.plan: поле `per:{k:'w'|'m'|'y',key}` (цель периода без даты; ключ: w=понедельник YYYY-MM-DD, m=YYYY-MM, y=YYYY) + задачи с датой внутри периода. Отчёт по задаче `t.rep` и правка `t.txt` с растущими полями — только в «Настроении» (карточка из 27-planer.js: card() проверяет ui.tab=='mood'). 27-planer.js отдаёт window.plX и window.plGrow.
### js/37-pasjans.js (≈160 стр.)
«Пасьянс инфы»: доска из 4 зон-рамок для недели/месяца/года (board с полем `pj:'w:2026-11-30'`, скрыта из общего списка досок; кнопка «🃏 Пасьянс» в видах периода → pjBoard). Карточка = стикер `t:'st'` с `ref`: n:заметка h:ДЗ s:предмет b:доска d:день p:пара(event id) k:привычка m:день настроения l:задача планёра f:человек. window.pjPick/pjPreview/pjAdd вызываются из 20-boards-gestures.js (🔗, ↗ и меню ⋯ «Добавить карточку-ссылку»). Превью → «Открыть» (pjGo). Для заметок — «✂ Выбрать цитату»: баннер `#pjq` поверх заметки, цитата кладётся в `o.q` и в текст карточки.

### js/38-dossier.js (≈230 стр.)
Раздел «Заметки»: вкладки Заметки · Доска · Досье · Полка (S.nsv = n|b|d|s; доска = window.bdListV из 20, пасьянс-доски скрыты). Досье: S.dos={g:группы,p:люди,d:справочники значений,f:свои поля}; человек {id,n,g:[],inf:'u|g|w|x',v:{ctx,loc,str,use,weak,risk,com,know,...}}. Форма — полноэкранный лист #dsh (ui.dpf — черновик). В заметках `@Имя` → `<span class="dlk" data-dp="id">`; тап по ней открывает человека; на странице человека — «Упоминается в заметках».

