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

### js/20-boards-gestures.js (133 стр., 23 КБ)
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

### js/27-planer.js (133 стр., 16 КБ)
Разделы: Планёр: задачи, медали, ссылки на подприложения · вкладка «plan» и вставки в главную / расписание / Ещё
Функции: wkNext, openLink, card, form, readForm, planV, mini

### js/28-export-fix.js (21 стр., 2 КБ)
Разделы: Экспорт JSON: все фото/файлы вместе с данными; импорт без потерь
Функции: collect, getB, parseBk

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

### js/35-update-pack.js (110 стр., 13 КБ)
Разделы: Обновление: шаблоны заметок · ДЗ с пары · автокопии · настройка главной и оформления · ШАБЛОНЫ ЗАМЕТОК · ДЗ С ПАРЫ · АВТОКОПИИ · ГЛАВНАЯ: порядок · скрытие · размер · оформление · оформление: акцент и время суток · обёртка рендера
Функции: putBlocks, autoBak, runAuto, dueAuto, moreCards, kids, homeApply, theme

### js/36-periods.js (82 стр., 8 КБ)
Разделы: «Настроение»: режимы Неделя · Месяц · Год (задачи периода, отчёт по задаче)
Функции: strip, periodV, fixMood

### js/37-pasjans.js (122 стр., 12 КБ)
Разделы: Пасьянс инфы: доска на 4 зоны для недели / месяца / года + карточки-ссылки на что угодно · что за объект стоит за ссылкой: иконка, заголовок, строки, цвет · куда ведёт ссылка · выбор объекта для карточки · превью карточки: сначала смотрим, потом «Открыть» · меню доски «Добавить карточку-ссылку»: выбираем зону → объект · создать/открыть пасьянс периода · режим «выделите текст»: баннер поверх заметки
Функции: sheet, info, go, items, pjPick, pjPreview, pjAdd, pjBoard, banner

### js/38-dossier.js (161 стр., 19 КБ)
Разделы: Заметки: вкладки «Заметки · Доска · Досье · Полка», Досье людей, ссылки @Имя в заметках · список и страница · форма «стильный лист» · обработчики списка / страницы · управление группами, полями и справочниками · вкладки раздела «Заметки» · @Имя в заметках
Функции: sheet, askName, card, listV, pageV, open, read, dsr, close, kpick, removeP, nfield, manage, fixNotes, mcheck, mshow, mapply

### js/39-cloud.js (274 стр., 24 КБ)
Разделы: ключи, которые остаются только на устройстве (настройки устройства, корзина, история версий) · быстрый хэш строки (cyrb53) — чтобы замечать изменения записей · расписание из ссылки каждое устройство скачивает само — его не синхронизируем · сравнить текущее состояние с тем, что знаем: что изменилось/добавилось/удалено — помечаем «не отправлено» · склейка заметок: блоки обеих версий объединяются, ничего не теряется · пришла более СТАРАЯ запись, а у нас несохранённая правка: заметки склеиваем, остальное — копию чужой версии в корзину · применить пришедшие из облака записи в S · сеть · пока человек печатает — не трогаем S (подождём) · файлы (фото, вложения, видео) через Supabase Storage · главный цикл · мгновенная синхронизация (Supabase Realtime). Если не получилось — остаётся опрос раз в 90 секунд · история: снимки всех данных в облаке (откат всего приложения) · вход · карточка в «Ещё»
Функции: H, snap, scan, mergeBlocks, noteMerge, olderConflict, applyRows, persistS, setSess, tok, api, idle, pull, push, fkeys, lget, filesRun, sync, rtStop, rtStart, snapData, takeSnap, autoSnap, listSnaps, restoreSnap, errMsg, authCall, onLogin, modal, histModal, card

### js/40-liveupdate.js (34 стр., 3 КБ)
Функции: txt, check, card

### js/41-schedule-sync.js (172 стр., 16 КБ)
Разделы: более терпимый разбор .ics: время в UTC (Z) переводится в местное, у занятий всегда стабильный id, отменённые помечаются · скачивание: пробуем несколько способов подряд · второй источник: зеркало sevsu.su (API /api/schedule?group=…&week=N) · что изменилось в будущих занятиях · карточка в «Ещё» и окна · группа по умолчанию (можно сменить в «Источник») · когда пробуем обновить
Функции: H, parse, once, fetchText, fetchICS, semStartFromSite, mapLesson, loadMirror, diff, run, card, overlay, linkModal, diagModal

### js/42-ai-chat.js (71 стр., 7 КБ)
Разделы: что знает помощник о тебе · запрос · окно чата · карточка в «Ещё»
Функции: context, ask, draw, open

<!-- INDEX:END -->
