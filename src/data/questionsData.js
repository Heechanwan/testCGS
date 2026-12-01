// Bundled question bank with hashed answer keys (no plaintext answer key in public assets)
const SALT = 'st_2026_kz_gl_9x';

export function hashChoice(qId, idx) {
  const str = `${SALT}::${qId}::${idx}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'));
}

export function verifyAnswer(question, answerIdx) {
  if (!question || answerIdx === null || answerIdx === undefined) return false;
  return hashChoice(question.id, answerIdx) === question.answerKey;
}

export function resolveCorrectIndex(question) {
  if (!question) return -1;
  for (let i = 0; i < question.answers.length; i++) {
    if (verifyAnswer(question, i)) return i;
  }
  return -1;
}

export const QUESTIONS = [
  {
    "id": 1,
    "question": "Что произойдет при выполнении следующего кода в Python на уровне в Лесу?",
    "question_uz": "O'rmon darajasida Python-da quyidagi kod bajarilganda nima sodir bo'ladi?",
    "code": "while True:\n    enemy = hero.findNearestEnemy()\n    if enemy:\n        hero.attack(enemy)\n    hero.moveRight()",
    "answers": [
      "Герой атакует ближайшего врага при его наличии, а затем сдвинется вправо независимо от того, был ли найден враг",
      "Герой сдвинется вправо только в том случае, если переменная enemy равна None и рядом никого нет",
      "Интерпретатор выдаст ошибку отступов IndentationError на строке hero.moveRight() из-за выхода из блока if",
      "Бесконечный цикл while True автоматически завершится сразу после первой успешной атаки по ближайшему врагу"
    ],
    "answers_uz": [
      "Qahramon eng yaqin dushman bor bo'lsa unga hujum qiladi, so'ng dushman topilgan-topilmaganidan qat'i nazar o'ngga siljiydi",
      "Qahramon faqat enemy o'zgaruvchisi None ga teng bo'lganda va atrofda hech kim bo'lmagandagina o'ngga siljiydi",
      "Interpretator if blokidan chiqish sababli hero.moveRight() qatorida IndentationError chekinish xatosini beradi",
      "Cheksiz while True sikli eng yaqin dushmanga birinchi muvaffaqiyatli hujumdan so'ng darhol avtomatik tugaydi"
    ],
    "answerKey": "8fc61c74a139ff11"
  },
  {
    "id": 2,
    "question": "Какой баг логики заложен в этом фрагменте на уровне с монетами?",
    "question_uz": "Tangalar darajasidagi ushbu kod parchasida qanday mantiqiy xato (bug) bor?",
    "code": "while True:\n    item = hero.findNearestItem()\n    if item:\n        hero.moveXY(item.pos.x, item.pos.y)",
    "answers": [
      "Код не запустится из-за ошибки, так как у объекта item отсутствует свойство pos с координатами x и y",
      "Герой пойдет к выбранной монете и не сможет переключиться на более близкую, пока полностью не дойдет до первой точки",
      "Метод hero.moveXY перемещает героя только вдоль горизонтальной оси X, полностью игнорируя координату по оси Y",
      "Цикл while True выполнится ровно один раз и остановится, как только герой подберет самую первую найденную монету"
    ],
    "answers_uz": [
      "Kod xatolik tufayli ishga tushmaydi, chunki item obyektida x va y koordinatali pos xususiyati mavjud emas",
      "Qahramon tanlangan tangaga qarab ketadi va birinchi nuqtaga to'liq yetib bormaguncha yaqinroq tangaga o'ta olmaydi",
      "hero.moveXY metodi qahramonni faqat gorizontal X o'qi bo'ylab siljitadi va Y o'qidagi koordinatani e'tiborsiz qoldiradi",
      "while True sikli roppa-rosa bir marta bajariladi va qahramon topilgan birinchi tangani olishi bilanoq to'xtaydi"
    ],
    "answerKey": "860edec85a75f3b3"
  },
  {
    "id": 3,
    "question": "Что выведет герой с помощью hero.say() при выполнении кода?",
    "question_uz": "Kod bajarilganda qahramon hero.say() orqali nima chiqaradi?",
    "code": "enemy = hero.findNearestEnemy()\nif enemy.type == \"thrower\":\n    hero.say(\"Метатель\")\nelif enemy.type == \"brawler\":\n    hero.say(\"Громила\")\nelse:\n    hero.say(\"Обычный\")",
    "answers": [
      "Герой в любом случае всегда произнесет фразу \"Обычный\", так как ветка else срабатывает после всех проверок",
      "Выведет \"Метатель\", \"Громила\" или \"Обычный\" при наличии врага, но программа упадет с ошибкой, если enemy равен None",
      "Python сначала проверит свойство enemy.type, а если врага нет, автоматически подставит строку None без ошибки",
      "Герой вместо этих трех фраз выведет уникальное имя врага из его свойства enemy.id на текущей итерации"
    ],
    "answers_uz": [
      "Qahramon har qanday holatda ham \"Обычный\" iborasini aytadi, chunki else tarmog'i barcha tekshiruvlardan keyin ishlaydi",
      "Dushman bo'lsa \"Метатель\", \"Громила\" yoki \"Обычный\" chiqaradi, lekin enemy None ga teng bo'lsa dastur xato bilan to'xtaydi",
      "Python avval enemy.type xususiyatini tekshiradi, agar dushman bo'lmasa, xatosiz avtomatik ravishda None satrini qo'yadi",
      "Qahramon ushbu uchta ibora o'rniga joriy takrorlanishda dushmanning enemy.id xususiyatidagi noyob nomini chiqaradi"
    ],
    "answerKey": "084fe6f14e74694a"
  },
  {
    "id": 4,
    "question": "Как исправить код для проверки дистанции до цели перед атакой?",
    "question_uz": "Hujumdan oldin nishongacha bo'lgan masofani tekshirish uchun kodni qanday tuzatish kerak?",
    "code": "enemy = hero.findNearestEnemy()\nif hero.distanceTo(enemy) < 10 and enemy:\n    hero.attack(enemy)",
    "answers": [
      "Поменять местами условия в выражении: сначала проверить наличие врага if enemy and hero.distanceTo(enemy) < 10:",
      "Заменить логический оператор and на оператор or, чтобы условие оставалось истинным при отсутствии врага",
      "Полностью удалить вызов hero.distanceTo(enemy) и проверять только if enemy:, так как герой сам добежит до цели",
      "Добавить оператор break сразу после вызова hero.attack(enemy), чтобы предотвратить ошибку при расчете дистанции"
    ],
    "answers_uz": [
      "Ifodadagi shartlar o'rnini almashtirish: avval dushman borligini if enemy and hero.distanceTo(enemy) < 10: deb tekshirish",
      "Mantiqiy and operatorini or operatoriga almashtirish, shunda dushman bo'lmaganda ham shart rost bo'lib qoladi",
      "hero.distanceTo(enemy) chaqiruvini butunlay o'chirib faqat if enemy: qoldirish, chunki qahramon o'zi yugurib boradi",
      "Masofani hisoblashda xatolik chiqmasligi uchun hero.attack(enemy) chaqiruvidan darhol keyin break operatorini qo'shish"
    ],
    "answerKey": "8d6fdf2d5f1a93cc"
  },
  {
    "id": 5,
    "question": "Какой результат даст следующая проверка при обходе препятствий в Лесу?",
    "question_uz": "O'rmondagi to'siqlarni aylanib o'tishda quyidagi tekshiruv qanday natija beradi?",
    "code": "enemy = hero.findNearestEnemy()\nif enemy and enemy.type == \"ogre\":\n    hero.moveXY(25, 35)\nelse:\n    hero.moveXY(40, 30)",
    "answers": [
      "Если найден враг с типом \"ogre\", герой пойдет в (25, 35), а во всех остальных случаях направится в точку (40, 30)",
      "Герой пойдет в точку (25, 35) только в том случае, если на карте не осталось ни одного врага любого типа",
      "Условие проверит только строку enemy.type, а само наличие объекта врага в переменной enemy проигнорирует",
      "Герой полностью остановится на месте и ничего не сделает, если встретит ближайшего врага с другим типом"
    ],
    "answers_uz": [
      "Agar \"ogre\" turidagi dushman topilsa, qahramon (25, 35) ga boradi, qolgan barcha hollarda esa (40, 30) nuqtaga yo'l oladi",
      "Qahramon faqat xaritada birorta ham dushman qolmagan taqdirdagina (25, 35) nuqtasiga qarab harakatlanadi",
      "Shart faqat enemy.type satrini tekshiradi, enemy o'zgaruvchisidagi dushman obyektining mavjudligini e'tiborsiz qoldiradi",
      "Agar boshqa turdagi eng yaqin dushman uchrasa, qahramon joyida to'liq to'xtab qoladi va hech narsa qilmaydi"
    ],
    "answerKey": "2233583869ea460d"
  },
  {
    "id": 6,
    "question": "В чем ошибка этого цикла при защите прохода в Лесу?",
    "question_uz": "O'rmondagi o'tish joyini himoya qilishda ushbu siklning xatosi nimada?",
    "code": "while True:\n    enemy = hero.findNearestEnemy()\n    if enemy:\n        hero.buildXY(\"fence\", 30, 25)\n        hero.attack(enemy)",
    "answers": [
      "Герой будет пытаться строить забор в одной и той же точке на каждой итерации, пока не кончится золото или цель",
      "Метод hero.buildXY не поддерживает строку \"fence\", поэтому для постройки укреплений нужно использовать только \"wall\"",
      "Вызов метода hero.attack(enemy) внутри условного блока if запрещен, если перед ним уже вызвана команда постройки",
      "Цикл while True автоматически завершится сразу после постройки первого забора, и герой не перейдет к атаке врага"
    ],
    "answers_uz": [
      "Qahramon oltin tugamaguncha yoki nishon yo'qolmaguncha har bir takrorlanishda bir xil nuqtada panjara qurishga urinaveradi",
      "hero.buildXY metodi \"fence\" satrini qo'llab-quvvatlamaydi, shuning uchun to'siq qurishda faqat \"wall\" ishlatilishi kerak",
      "Shartli if bloki ichida oldin qurilish buyrug'i chaqirilgan bo'lsa, hero.attack(enemy) metodini chaqirish taqiqlanadi",
      "Birinchi panjara qurilishi bilanoq while True sikli avtomatik tugaydi va qahramon dushmanga hujum qilishga o'tmaydi"
    ],
    "answerKey": "99a3f50f662600ea"
  },
  {
    "id": 7,
    "question": "Что произойдет при запуске такого кода в Подземельях?",
    "question_uz": "Yer osti yo'llarida bunday kod ishga tushirilganda nima sodir bo'ladi?",
    "code": "hero.moveRight()\nhero.moveRight()\n    hero.moveUp()",
    "answers": [
      "Герой спокойно выполнит две команды движения вправо, а затем сделает один шаг вверх без каких-либо ошибок",
      "Интерпретатор выдаст ошибку IndentationError из-за лишнего отступа перед вызовом команды hero.moveUp()",
      "Герой проигнорирует и пропустит второй вызов hero.moveRight(), сразу перейдя к движению вверх по карте",
      "Код выполнится полностью, но команда hero.moveUp() из-за отступа сработает два раза подряд вместо одного"
    ],
    "answers_uz": [
      "Qahramon o'ngga yurishning ikkita buyrug'ini xotirjam bajaradi, so'ngra hech qanday xatosiz yuqoriga bir qadam tashlaydi",
      "Interpretator hero.moveUp() buyrug'i oldidagi ortiqcha bo'sh joy (chekinish) sababli IndentationError xatosini beradi",
      "Qahramon ikkinchi hero.moveRight() chaqiruvini o'tkazib yuboradi va darhol xarita bo'ylab yuqoriga harakatlanishga o'tadi",
      "Kod to'liq bajariladi, lekin hero.moveUp() buyrug'i chekinish tufayli bir marta o'rniga ketma-ket ikki marta ishlaydi"
    ],
    "answerKey": "cc026e85455d1c86"
  },
  {
    "id": 8,
    "question": "Какое логическое значение примет условие при x = 15 и y = 20?",
    "question_uz": "x = 15 va y = 20 bo'lganda shart qanday mantiqiy qiymat oladi?",
    "code": "if not (x > 20 or y < 15):\n    hero.say(\"В зоне\")",
    "answers": [
      "Условие истинно: x > 20 ложно и y < 15 ложно, значит скобка дает False, а оператор not превращает ее в True",
      "Условие ложно, так как оба числа положительные и в сумме превышают пороговые значения 20 и 15 в выражении",
      "Условие станет истинным только в том случае, если переменная x равна ровно 20, а переменная y равна ровно 15",
      "Интерпретатор выдаст ошибку синтаксиса SyntaxError из-за сочетания оператора not и круглых скобок после if"
    ],
    "answers_uz": [
      "Shart rost: x > 20 yolg'on va y < 15 yolg'on, demak qavs False beradi, not operatori esa uni True ga aylantiradi",
      "Shart yolg'on, chunki ikkala son ham musbat va ularning yig'indisi ifodadagi 20 hamda 15 chegaralaridan oshib ketadi",
      "Shart faqat x o'zgaruvchisi aniq 20 ga va y o'zgaruvchisi aniq 15 ga teng bo'lgan taqdirdagina rost bo'ladi",
      "Interpretator if dan keyin not operatori va dumaloq qavslar birga kelgani sababli SyntaxError sintaksis xatosini beradi"
    ],
    "answerKey": "512266c19587a388"
  },
  {
    "id": 9,
    "question": "Зачем в задаче по сбору самоцветов пишут подобную проверку?",
    "question_uz": "Qimmatbaho toshlarni yig'ish masalasida nima uchun bunday tekshiruv yoziladi?",
    "code": "item = hero.findNearestItem()\nif item and item.value > 2:\n    hero.moveXY(item.pos.x, item.pos.y)",
    "answers": [
      "Чтобы герой подбирал только ценные предметы, у которых номинал стоимости строго больше 2, игнорируя мелкие",
      "Чтобы герой игнорировал все предметы, которые находятся дальше координат (2, 2) от начальной позиции героя",
      "Чтобы автоматически увеличить стоимость каждой найденной на карте монеты в 2 раза перед тем, как ее подобрать",
      "Чтобы полностью остановить цикл поиска сокровищ сразу после того, как на карте появится хотя бы один дорогой предмет"
    ],
    "answers_uz": [
      "Qahramon mayda tangalarni chetlab o'tib, faqat qiymati qat'iy 2 dan katta bo'lgan qimmatbaho buyumlarni olishi uchun",
      "Qahramon boshlang'ich pozitsiyasidan (2, 2) koordinatalaridan uzoqroqda joylashgan barcha buyumlarni e'tiborsiz qoldirishi uchun",
      "Xaritada topilgan har bir tangani olishdan oldin uning qiymatini avtomatik ravishda 2 barobar oshirish uchun",
      "Xaritada kamida bitta qimmat buyum paydo bo'lishi bilanoq xazina qidirish siklini butunlay to'xtatish uchun"
    ],
    "answerKey": "d9675e3c214e9cc9"
  },
  {
    "id": 10,
    "question": "Какой фрагмент корректно атакует конкретного врага по имени, если он найден?",
    "question_uz": "Qaysi kod parchasi aniq bir dushmanga nomi bo'yicha, agar u topilsa, to'g'ri hujum qiladi?",
    "answers": [
      "enemy = hero.findNearestEnemy()\nif enemy and enemy.id == \"Kratt\":\n    hero.attack(enemy)",
      "enemy = hero.findNearestEnemy()\nif enemy.id = \"Kratt\":\n    hero.attack(enemy)",
      "if hero.findNearestEnemy().id == \"Kratt\":\n    hero.attack(\"Kratt\")",
      "enemy = hero.findNearestEnemy()\nif enemy == \"Kratt\":\n    hero.attack(enemy)"
    ],
    "answers_uz": [
      "enemy = hero.findNearestEnemy()\nif enemy and enemy.id == \"Kratt\":\n    hero.attack(enemy)",
      "enemy = hero.findNearestEnemy()\nif enemy.id = \"Kratt\":\n    hero.attack(enemy)",
      "if hero.findNearestEnemy().id == \"Kratt\":\n    hero.attack(\"Kratt\")",
      "enemy = hero.findNearestEnemy()\nif enemy == \"Kratt\":\n    hero.attack(enemy)"
    ],
    "answerKey": "bb94e304c0875161"
  },
  {
    "id": 11,
    "question": "Что делает переменная attacks в этом коде?",
    "question_uz": "Ushbu kodda attacks o'zgaruvchisi nima vazifa bajaradi?",
    "code": "attacks = 0\nwhile attacks < 3:\n    enemy = hero.findNearestEnemy()\n    if enemy:\n        hero.attack(enemy)\n        attacks += 1",
    "answers": [
      "Считает выполненные удары и ограничивает число успешных атак в этом цикле ровно тремя срабатываниями",
      "Задает силу урона каждой следующей атаки героя равной 3 единицам, пока не закончится здоровье врага",
      "Подсчитывает общее количество всех врагов на всей карте и завершает уровень, если их меньше трех",
      "Заставляет героя отступить назад ровно после третьего шага по карте, даже если враги еще остались рядом"
    ],
    "answers_uz": [
      "Bajarilgan zarbalarni sanaydi va ushbu sikldagi muvaffaqiyatli hujumlar sonini roppa-rosa uchta bilan cheklaydi",
      "Dushmanning sog'lig'i tugamaguncha qahramonning har bir keyingi hujum zarari kuchini 3 birlikka teng qilib belgilaydi",
      "Butun xaritadagi barcha dushmanlarning umumiy sonini hisoblaydi va ular uchtadan kam bo'lsa darajani tugatadi",
      "Atrofda dushmanlar qolgan bo'lsa ham xaritada roppa-rosa uchinchi qadamdan keyin qahramonni orqaga chekinishga majbur qiladi"
    ],
    "answerKey": "134fb929dd99a30e"
  },
  {
    "id": 12,
    "question": "Почему в коде ниже герой может застрять или пропустить атаку?",
    "question_uz": "Nima uchun quyidagi kodda qahramon tiqilib qolishi yoki hujumni o'tkazib yuborishi mumkin?",
    "code": "while True:\n    enemy = hero.findNearestEnemy()\n    if enemy:\n        hero.moveXY(enemy.pos.x, enemy.pos.y)\n        hero.attack(enemy)",
    "answers": [
      "Пока герой идет в точку (enemy.pos.x, enemy.pos.y), враг может сместиться или погибнуть, а moveXY блокирует цикл до прихода",
      "В Python метод hero.attack() нельзя вызывать сразу после hero.moveXY(), так как они конфликтуют внутри одного блока if",
      "Свойство enemy.pos.x всегда возвращает 0 для движущихся врагов, поэтому герой постоянно уходит в левый верхний угол",
      "Тело цикла while True в Python не может содержать подряд два вызова методов объекта hero внутри одного условия"
    ],
    "answers_uz": [
      "Qahramon (enemy.pos.x, enemy.pos.y) nuqtasiga borguncha dushman siljishi yoki halok bo'lishi mumkin, moveXY esa yetguncha siklni bloklaydi",
      "Python-da hero.moveXY() dan darhol keyin hero.attack() ni chaqirib bo'lmaydi, chunki ular bir if bloki ichida to'qnashadi",
      "Harakatlanuvchi dushmanlar uchun enemy.pos.x har doim 0 qaytaradi, shuning uchun qahramon doimo chap yuqori burchakka ketadi",
      "Python-dagi while True sikli tanasi bitta shart ichida ketma-ket ikkita hero obyekti metodini o'z ichiga ololmaydi"
    ],
    "answerKey": "be87d1ee219a812f"
  },
  {
    "id": 13,
    "question": "Какой оператор сравнения нужно поставить вместо ???, чтобы атаковать врага только если он ближе 15 единиц?",
    "question_uz": "Dushmanga faqat 15 birlikdan yaqinroq bo'lgandagina hujum qilish uchun ??? o'rniga qaysi taqqoslash operatorini qo'yish kerak?",
    "code": "enemy = hero.findNearestEnemy()\nif enemy and hero.distanceTo(enemy) ??? 15:\n    hero.attack(enemy)",
    "answers": [
      "Оператор < (строго меньше 15 единиц дистанции до цели)",
      "Оператор = (простое присваивание значения внутри условия)",
      "Оператор <> (проверка неравенства дистанции числу 15)",
      "Оператор == (атака только на точном расстоянии ровно 15.0)"
    ],
    "answers_uz": [
      "< operatori (nishongacha bo'lgan masofa 15 birlikdan qat'iy kichik)",
      "= operatori (shart ichida oddiy qiymat berish)",
      "<> operatori (masofa 15 soniga teng emasligini tekshirish)",
      "== operatori (faqat roppa-rosa 15.0 aniq masofada hujum qilish)"
    ],
    "answerKey": "3e46cceb856a667c"
  },
  {
    "id": 14,
    "question": "Что произойдет, если написать if enemy: вместо if enemy == True: при проверке результата hero.findNearestEnemy()?",
    "question_uz": "hero.findNearestEnemy() natijasini tekshirishda if enemy == True: o'rniga if enemy: yozilsa nima bo'ladi?",
    "answers": [
      "Код будет работать корректно, так как найденные объекты врагов в логическом контексте истинны, а пустое значение None ложно",
      "Код всегда будет считать, что враг найден, и зайдет внутрь блока if, даже если функция вернула пустое значение None",
      "Возникнет ошибка типов TypeError, потому что в Python нельзя передавать объект врага в условие if без сравнения с True",
      "Герой перестанет различать стороны и начнет атаковать дружественных союзников вместо ближайших врагов на карте"
    ],
    "answers_uz": [
      "Kod to'g'ri ishlaydi, chunki topilgan dushman obyektlari mantiqiy kontekstda rost, bo'sh None qiymati esa yolg'on hisoblanadi",
      "Kod funksiya bo'sh None qiymatini qaytargan taqdirda ham doimo dushman topilgan deb hisoblaydi va if bloki ichiga kiradi",
      "TypeError tur xatosi yuzaga keladi, chunki Python-da dushman obyektini True bilan taqqoslamasdan if shartiga berib bo'lmaydi",
      "Qahramon tomonlarni ajrata olmay qoladi va xaritadagi eng yaqin dushmanlar o'rniga do'stona ittifoqchilarga hujum qila boshlaydi"
    ],
    "answerKey": "4e021ec820262abd"
  },
  {
    "id": 15,
    "question": "Какой блок выполнится при enemy = None?",
    "question_uz": "enemy = None bo'lganda qaysi blok bajariladi?",
    "code": "enemy = hero.findNearestEnemy()\nif enemy:\n    hero.attack(enemy)\nelif hero.findNearestItem():\n    item = hero.findNearestItem()\n    hero.moveXY(item.pos.x, item.pos.y)\nelse:\n    hero.moveXY(20, 20)",
    "answers": [
      "Ветка if пропустится; если на карте есть предмет — герой пойдет к нему по ветке elif, иначе пойдет в (20, 20)",
      "Независимо от наличия предметов на карте всегда выполнится только последняя ветка else с координатами (20, 20)",
      "Ветка elif выполнится самой первой, даже до проверки if enemy:, потому что поиск предметов имеет более высокий приоритет",
      "Программа завершится с ошибкой исполнения на строке if enemy:, так как значение None нельзя использовать в условии"
    ],
    "answers_uz": [
      "if tarmog'i o'tkaziladi; agar xaritada buyum bo'lsa — qahramon elif bo'yicha unga boradi, aks holda (20, 20) ga boradi",
      "Xaritada buyumlar bor-yo'qligidan qat'i nazar har doim faqat (20, 20) koordinatali oxirgi else tarmog'i bajariladi",
      "elif tarmog'i eng birinchi bo'lib, hatto if enemy: tekshiruvidan ham oldin bajariladi, chunki buyum izlash ustunroq turadi",
      "Dastur if enemy: qatorida bajarish xatosi bilan to'xtaydi, chunki shart ichida None qiymatini ishlatib bo'lmaydi"
    ],
    "answerKey": "44a7cbbd1f0967fa"
  },
  {
    "id": 16,
    "question": "В чем разница между = и == в следующем коде?",
    "question_uz": "Quyidagi kodda = va == orasidagi farq nimada?",
    "code": "enemy = hero.findNearestEnemy()\nif enemy and enemy.type == \"munchkin\":\n    hero.attack(enemy)",
    "answers": [
      "Одиночный знак = присваивает значение переменной слева, а двойной знак == сравнивает два значения на равенство",
      "Двойной знак == присваивает новое значение переменной, а одиночный знак = используется только для проверки равенства",
      "Оба оператора выполняют абсолютно одинаковое действие внутри блока if и взаимозаменяемы в любых условиях Python",
      "Оператор сравнения == работает исключительно для числовых значений, а для текстовых строк всегда используют знак ="
    ],
    "answers_uz": [
      "Yakka = belgisi chapdagi o'zgaruvchiga qiymat beradi, qo'sh == belgisi esa ikkita qiymatning tengligini taqqoslaydi",
      "Qo'sh == belgisi o'zgaruvchiga yangi qiymat beradi, yakka = belgisi esa faqat tenglikni tekshirish uchun ishlatiladi",
      "Ikkala operator ham if bloki ichida mutlaqo bir xil vazifani bajaradi va Python-ning barcha shartlarida o'rin almashadi",
      "Taqqoslash operatori == faqat sonli qiymatlar uchun ishlaydi, matnli satrlar uchun esa doimo = belgisi qo'llaniladi"
    ],
    "answerKey": "023b2302d8fed7eb"
  },
  {
    "id": 17,
    "question": "Что выведет этот фрагмент, если gold = 25?",
    "question_uz": "Agar gold = 25 bo'lsa, ushbu kod parchasi nima chiqaradi?",
    "code": "if gold >= 50:\n    hero.say(\"Хватит на всё\")\nelif gold >= 20:\n    hero.say(\"Хватит на приманку\")\nelse:\n    hero.say(\"Копим золото\")",
    "answers": [
      "Выведет \"Хватит на приманку\", так как 25 меньше 50, но подходит под второе условие >= 20",
      "Выведет \"Хватит на всё\", потому что в цепочке проверок выбирается самая первая строка с hero.say",
      "Выведет \"Копим золото\", так как значение 25 не равно ни 50, ни 20 в проверяемых условиях",
      "Ничего не выведет, так как оба условия >= 50 и >= 20 требуют точного совпадения суммы золота"
    ],
    "answers_uz": [
      "\"Хватит на приманку\" chiqaradi, chunki 25 soni 50 dan kichik, lekin >= 20 ikkinchi shartiga mos keladi",
      "\"Хватит на всё\" chiqaradi, chunki tekshiruvlar zanjirida hero.say yozilgan eng birinchi qator tanlanadi",
      "\"Копим золото\" chiqaradi, chunki 25 qiymati tekshirilayotgan shartlardagi na 50 ga, na 20 ga teng emas",
      "Hech narsa chiqarmaydi, chunki >= 50 va >= 20 shartlarining ikkalasi ham oltin miqdori aniq mos kelishini talab qiladi"
    ],
    "answerKey": "c435871fbbd77638"
  },
  {
    "id": 18,
    "question": "Зачем иногда сохраняют координаты в отдельные переменные перед движением?",
    "question_uz": "Nima uchun harakatlanishdan oldin koordinatalar ba'zan alohida o'zgaruvchilarga saqlanadi?",
    "code": "item = hero.findNearestItem()\nif item:\n    x = item.pos.x\n    y = item.pos.y\n    hero.moveXY(x, y)",
    "answers": [
      "Для лучшей читаемости кода и возможности повторно использовать координаты без лишних обращений к item.pos",
      "Потому что метод hero.moveXY() физически не принимает длинные выражения вида item.pos.x напрямую в скобках",
      "Чтобы таким образом сдвинуть и перезаписать координаты самого найденного предмета на игровой карте уровня",
      "Чтобы отключить задержку анимации движения на уровне и ускорить переход героя к следующему найденному предмету"
    ],
    "answers_uz": [
      "Kod yaxshiroq o'qilishi va item.pos ga qayta-qayta murojaat qilmasdan koordinatalarni qayta ishlatish imkoniyati uchun",
      "Chunki hero.moveXY() metodi qavslar ichida to'g'ridan-to'g'ri item.pos.x ko'rinishidagi uzun ifodalarni qabul qilmaydi",
      "Shu yo'l bilan darajaning o'yin xaritasida topilgan buyumning o'z koordinatalarini siljitish va qayta yozish uchun",
      "Darajada harakatlanish animatsiyasi kechikishini o'chirish va qahramonning keyingi buyumga o'tishini tezlashtirish uchun"
    ],
    "answerKey": "91dc7f4cd78a8179"
  },
  {
    "id": 19,
    "question": "Какой код корректно проверяет, что враг существует И его тип не равен \"ogre\"?",
    "question_uz": "Qaysi kod dushman mavjudligini VA uning turi \"ogre\" ga teng emasligini to'g'ri tekshiradi?",
    "answers": [
      "if enemy and enemy.type != \"ogre\":\n    hero.attack(enemy)",
      "if enemy or enemy.type != \"ogre\":\n    hero.attack(enemy)",
      "if enemy and enemy.type not \"ogre\":\n    hero.attack(enemy)",
      "if enemy.type <> \"ogre\" and enemy:\n    hero.attack(enemy)"
    ],
    "answers_uz": [
      "if enemy and enemy.type != \"ogre\":\n    hero.attack(enemy)",
      "if enemy or enemy.type != \"ogre\":\n    hero.attack(enemy)",
      "if enemy and enemy.type not \"ogre\":\n    hero.attack(enemy)",
      "if enemy.type <> \"ogre\" and enemy:\n    hero.attack(enemy)"
    ],
    "answerKey": "099787d1a324a5c6"
  },
  {
    "id": 20,
    "question": "Что произойдет, если забыть двоеточие : в конце строки while True?",
    "question_uz": "while True qatorining oxirida ikki nuqta : qo'yish unutilsa nima bo'ladi?",
    "answers": [
      "Возникнет синтаксическая ошибка SyntaxError еще на этапе разбора кода до начала выполнения программы",
      "Цикл выполнится ровно один раз без ошибки, а затем перейдет к следующей строке программы",
      "Герой не запустит цикл, проигнорирует вложенные строки и сразу сделает шаг влево по умолчанию",
      "Ключевое слово True автоматически превратится в False, и тело цикла просто никогда не запустится"
    ],
    "answers_uz": [
      "Dastur bajarilishidan oldin kodni tahlil qilish bosqichidayoq SyntaxError sintaksis xatosi yuzaga keladi",
      "Sikl xatosiz roppa-rosa bir marta bajariladi va keyin dasturning navbatdagi qatoriga o'tadi",
      "Qahramon siklni ishga tushirmaydi, ichki qatorlarni e'tiborsiz qoldiradi va o'z-o'zidan chapga qadam tashlaydi",
      "True kalit so'zi avtomatik ravishda False ga aylanadi va sikl tanasi shunchaki hech qachon ishga tushmaydi"
    ],
    "answerKey": "cd6fbe01f0d7f4c4"
  },
  {
    "id": 21,
    "question": "Какая проблема возникнет в этом коде, если враг далеко, а герой должен сначала подойти к нему?",
    "question_uz": "Agar dushman uzoqda bo'lsa va qahramon avval unga yaqinlashishi kerak bo'lsa, bu kodda qanday muammo yuzaga keladi?",
    "code": "enemy = hero.findNearestEnemy()\nif enemy:\n    hero.attack(enemy)",
    "answers": [
      "Если враг находится вне радиуса удара, герой не сможет ударить и не подойдет, если в коде нет движения",
      "Герой автоматически телепортируется к координатам врага, как только программа вызовет метод hero.attack(enemy)",
      "Метод hero.attack() обладает бесконечной дальностью и мгновенно уничтожит врага с любого конца карты",
      "При попытке атаковать далекого врага интерпретатор Python немедленно остановится с ошибкой ReferenceError"
    ],
    "answers_uz": [
      "Agar dushman zarba radiusidan tashqarida bo'lsa, kodda harakat buyrug'i bo'lmasa qahramon ura olmaydi va yaqinlashmaydi",
      "Dastur hero.attack(enemy) metodini chaqirishi bilanoq qahramon avtomatik ravishda dushman koordinatalariga teleportatsiya bo'ladi",
      "hero.attack() metodi cheksiz uzoqlikka ega va xaritadagi istalgan nuqtadan dushmanni bir zumda yo'q qiladi",
      "Uzoqdagi dushmanga hujum qilishga urinilganda Python interpretatori darhol ReferenceError xatosi bilan to'xtaydi"
    ],
    "answerKey": "55b4b57cebab05db"
  },
  {
    "id": 22,
    "question": "Что произойдет при выполнении этого цикла, если враг появляется только после первых двух шагов?",
    "question_uz": "Agar dushman faqat dastlabki ikki qadamdan keyingina paydo bo'lsa, ushbu sikl bajarilganda nima sodir bo'ladi?",
    "code": "steps = 0\nwhile steps < 2:\n    hero.moveRight()\n    steps += 1\n\nwhile True:\n    enemy = hero.findNearestEnemy()\n    if enemy:\n        hero.attack(enemy)",
    "answers": [
      "Герой сначала сделает два шага вправо, а затем перейдет в бесконечный цикл поиска и атаки появившихся врагов",
      "Герой сделает два шага вправо и сразу завершит уровень, не доходя до второго цикла с поиском врагов",
      "Второй цикл while True: никогда не запустится, так как в одной программе не может быть двух циклов while подряд",
      "Счетчик steps автоматически обнулится внутри второго цикла, и герой снова начнет бесконечно шагать вправо"
    ],
    "answers_uz": [
      "Qahramon avval o'ngga ikki qadam tashlaydi, so'ngra paydo bo'lgan dushmanlarni izlash va hujum qilishning cheksiz sikliga o'tadi",
      "Qahramon o'ngga ikki qadam tashlaydi va dushmanlarni qidiruvchi ikkinchi siklga yetmasdan darajani darhol tugatadi",
      "Ikkinchi while True: sikli hech qachon ishga tushmaydi, chunki bitta dasturda ketma-ket ikkita while sikli bo'lishi mumkin emas",
      "steps hisoblagichi ikkinchi sikl ichida avtomatik nolga tenglanadi va qahramon yana cheksiz o'ngga qadam tashlay boshlaydi"
    ],
    "answerKey": "ccfe42e3784bd7ea"
  },
  {
    "id": 23,
    "question": "Что выведет этот код при health = 10 и min_health = 25?",
    "question_uz": "health = 10 va min_health = 25 bo'lganda ushbu kod nima chiqaradi?",
    "code": "if hero.health < min_health:\n    hero.say(\"Отступаем!\")",
    "answers": [
      "Герой скажет \"Отступаем!\", если его текущее здоровье hero.health действительно меньше 25",
      "Код не выведет ничего, потому что число 10 в условии сравнивается как большее, чем 25",
      "Возникнет ошибка выполнения, потому что свойство hero.health нельзя сравнивать с обычным числом в переменной",
      "Фраза \"Отступаем!\" появится на экране исключительно в том случае, если здоровье hero.health равно ровно 0"
    ],
    "answers_uz": [
      "Agar qahramonning joriy sog'lig'i hero.health haqiqatan 25 dan kam bo'lsa, qahramon \"Отступаем!\" deydi",
      "Kod hech narsa chiqarmaydi, chunki shartda 10 soni 25 dan katta deb taqqoslanadi",
      "Bajarish xatosi yuzaga keladi, chunki hero.health xususiyatini o'zgaruvchidagi oddiy son bilan taqqoslab bo'lmaydi",
      "\"Отступаем!\" iborasi ekranda faqat hero.health sog'lig'i roppa-rosa 0 ga teng bo'lgan holdagina paydo bo'ladi"
    ],
    "answerKey": "58a7a4665c1bb8e9"
  },
  {
    "id": 24,
    "question": "Какой фрагмент корректно находит ближайший предмет и идет к нему только если предмет найден?",
    "question_uz": "Qaysi kod parchasi eng yaqin buyumni topadi va faqat buyum topilgan taqdirdagina unga boradi?",
    "answers": [
      "item = hero.findNearestItem()\nif item:\n    hero.moveXY(item.pos.x, item.pos.y)",
      "item = hero.findNearestItem()\nhero.moveXY(item.pos.x, item.pos.y)\nif item:\n    pass",
      "if hero.findNearestItem():\n    hero.moveXY(item.pos.x, item.pos.y)",
      "item == hero.findNearestItem()\nif item:\n    hero.moveXY(item.pos, item.pos)"
    ],
    "answers_uz": [
      "item = hero.findNearestItem()\nif item:\n    hero.moveXY(item.pos.x, item.pos.y)",
      "item = hero.findNearestItem()\nhero.moveXY(item.pos.x, item.pos.y)\nif item:\n    pass",
      "if hero.findNearestItem():\n    hero.moveXY(item.pos.x, item.pos.y)",
      "item == hero.findNearestItem()\nif item:\n    hero.moveXY(item.pos, item.pos)"
    ],
    "answerKey": "e004d2b5c15ff4a8"
  },
  {
    "id": 25,
    "question": "Почему в задачах на патрулирование в Лесу часто чередуют hero.moveXY(x, y) с проверкой hero.findNearestEnemy()?",
    "question_uz": "O'rmonda patrullik qilish masalalarida nima uchun hero.moveXY(x, y) ko'pincha hero.findNearestEnemy() tekshiruvi bilan navbatma-navbat yoziladi?",
    "answers": [
      "Чтобы герой между точками маршрута замечал появившихся врагов и успевал на них реагировать, а не шел вслепую",
      "Потому что метод hero.moveXY() синтаксически работает только тогда, когда рядом на карте уже есть живой враг",
      "Чтобы враги на карте сами выходили навстречу герою к координатам (x, y) сразу после вызова поиска",
      "Чтобы на каждой точке патрулирования обнулять внутренний счетчик собранных монет и сбрасывать таймер уровня"
    ],
    "answers_uz": [
      "Qahramon marshrut nuqtalari orasida paydo bo'lgan dushmanlarni payqab, ko'r-ko'rona yurmasdan ularga javob qaytarishi uchun",
      "Chunki hero.moveXY() metodi sintaktik jihatdan faqat xaritada yonida tirik dushman bo'lgandagina ishlaydi",
      "Qidiruv chaqirilishi bilanoq xaritadagi dushmanlarning o'zlari qahramon qarshisiga (x, y) koordinatalariga chiqishi uchun",
      "Patrullik qilishning har bir nuqtasida yig'ilgan tangalar ichki hisoblagichini nolga tushirish va daraja taymerini tiklash uchun"
    ],
    "answerKey": "e821f140487c441f"
  },
  {
    "id": 26,
    "question": "Какой результат даст выражение False and True or True в Python?",
    "question_uz": "Python-da False and True or True ifodasi qanday natija beradi?",
    "answers": [
      "Значение True: сначала вычисляется False and True (даст False), а затем False or True возвращает True",
      "Значение False: сначала вычисляется левая часть False and, которая сразу отбрасывает все остальные части после or",
      "Ошибка синтаксиса SyntaxError, так как в одном выражении нельзя использовать два разных логических оператора подряд",
      "Значение None: при смешивании операторов and и or без круглых скобок Python не может выбрать результат и возвращает None"
    ],
    "answers_uz": [
      "True qiymati: avval False and True hisoblanadi (False beradi), keyin False or True esa True qaytaradi",
      "False qiymati: avval chap tomondagi False and hisoblanadi va u or dan keyingi qolgan barcha qismlarni darhol bekor qiladi",
      "SyntaxError sintaksis xatosi, chunki bitta ifodada ketma-ket ikkita turli mantiqiy operatorni ishlatib bo'lmaydi",
      "None qiymati: and va or operatorlari qavssiz aralashtirilganda Python natijani tanlay olmaydi va None qaytaradi"
    ],
    "answerKey": "7f92c077e322217e"
  },
  {
    "id": 27,
    "question": "Что произойдет, если внутри while True: написать код без какого-либо продвижения героя и без проверки условий?",
    "question_uz": "Agar while True: ichiga qahramonni harakatlantirmaydigan va shartlarni tekshirmaydigan kod yozilsa nima bo'ladi?",
    "code": "while True:\n    enemy = hero.findNearestEnemy()",
    "answers": [
      "Цикл будет бесконечно искать ближайшего врага, но герой не будет двигаться и атаковать, что приведет к провалу",
      "Уровень автоматически завершится победой через 5 секунд, если герой просто стоит на месте и отслеживает врагов",
      "Как только переменная enemy получит ссылку на ближайшего врага, герой сам автоматически начнет атаку без команды",
      "Интерпретатор при обнаружении пустого цикла автоматически добавит команду hero.moveRight() в конец каждой итерации"
    ],
    "answers_uz": [
      "Sikl cheksiz eng yaqin dushmanni qidiradi, lekin qahramon harakatlanmaydi va hujum qilmaydi, bu mag'lubiyatga olib keladi",
      "Agar qahramon joyida turib dushmanlarni kuzatib tursa, daraja 5 soniyadan keyin avtomatik ravishda g'alaba bilan tugaydi",
      "enemy o'zgaruvchisi eng yaqin dushmanga havola olishi bilanoq qahramon buyruqsiz ham avtomatik hujumni boshlaydi",
      "Interpretator bo'sh siklni aniqlaganda har bir takrorlanish oxiriga avtomatik ravishda hero.moveRight() buyrug'ini qo'shadi"
    ],
    "answerKey": "bd985c5a6f4dd02d"
  },
  {
    "id": 28,
    "question": "Какой код правильно проверяет, что рядом есть враг, и если это \"thrower\", атакует его, иначе идет к (50, 40)?",
    "question_uz": "Qaysi kod yaqinda dushman borligini va agar u \"thrower\" bo'lsa unga hujum qilishni, aks holda (50, 40) ga borishni to'g'ri tekshiradi?",
    "answers": [
      "enemy = hero.findNearestEnemy()\nif enemy and enemy.type == \"thrower\":\n    hero.attack(enemy)\nelse:\n    hero.moveXY(50, 40)",
      "enemy = hero.findNearestEnemy()\nif enemy.type == \"thrower\" and enemy:\n    hero.attack(enemy)",
      "if enemy:\n    enemy = hero.findNearestEnemy()\n    hero.attack(enemy)",
      "if hero.attack(enemy):\n    hero.moveXY(50, 40)"
    ],
    "answers_uz": [
      "enemy = hero.findNearestEnemy()\nif enemy and enemy.type == \"thrower\":\n    hero.attack(enemy)\nelse:\n    hero.moveXY(50, 40)",
      "enemy = hero.findNearestEnemy()\nif enemy.type == \"thrower\" and enemy:\n    hero.attack(enemy)",
      "if enemy:\n    enemy = hero.findNearestEnemy()\n    hero.attack(enemy)",
      "if hero.attack(enemy):\n    hero.moveXY(50, 40)"
    ],
    "answerKey": "d727ef59d4920bec"
  },
  {
    "id": 29,
    "question": "Какое значение получит переменная step после выполнения этого фрагмента?",
    "question_uz": "Ushbu kod parchasi bajarilgandan so'ng step o'zgaruvchisi qanday qiymat oladi?",
    "code": "step = 1\nstep = step + 2\nstep *= 2",
    "answers": [
      "Значение 6: сначала 1 + 2 даст 3, а затем 3 умножится на 2 с помощью оператора *=",
      "Значение 5: сначала выполнится умножение 2 * 2, а затем прибавится исходное значение 1",
      "Значение 4: оператор *= 2 перезапишет предыдущее сложение и просто умножит 2 на 2",
      "Значение 3: строка step *= 2 не сохранит результат умножения без явного присваивания step ="
    ],
    "answers_uz": [
      "6 qiymati: avval 1 + 2 amali 3 ni beradi, so'ngra *= operatori yordamida 3 soni 2 ga ko'paytiriladi",
      "5 qiymati: avval 2 * 2 ko'paytirish bajariladi, so'ngra boshlang'ich 1 qiymati qo'shiladi",
      "4 qiymati: *= 2 operatori oldingi qo'shishni ustidan yozib yuboradi va shunchaki 2 ni 2 ga ko'paytiradi",
      "3 qiymati: step *= 2 qatori aniq step = yozilmasdan ko'paytirish natijasini saqlab qolmaydi"
    ],
    "answerKey": "0c1373b4e8dd6ac3"
  },
  {
    "id": 30,
    "question": "В чем главная ошибка новичка в этом коде на уровне с несколькими волнами врагов?",
    "question_uz": "Bir nechta dushman to'lqinlari bo'lgan darajada yangi boshlovchining ushbu koddagi asosiy xatosi nimada?",
    "code": "enemy = hero.findNearestEnemy()\nwhile True:\n    if enemy:\n        hero.attack(enemy)",
    "answers": [
      "Функция hero.findNearestEnemy() вызвана до цикла, поэтому новые враги или смена цели не обновят переменную enemy",
      "Цикл while True: в Python синтаксически не может находиться ниже строки, в которой ранее создавалась переменная",
      "Вызывать метод hero.attack(enemy) запрещено внутри условного блока if, если он находится внутри бесконечного цикла",
      "Переменная enemy не может хранить объект врага дольше одной итерации, и Python автоматически очистит ее до None"
    ],
    "answers_uz": [
      "hero.findNearestEnemy() sikldan oldin chaqirilgan, shuning uchun yangi dushmanlar yoki nishon o'zgarishi enemy ni yangilamaydi",
      "Python-da while True: sikli sintaktik jihatdan avval o'zgaruvchi yaratilgan qatorning pastida joylasha olmaydi",
      "Cheksiz sikl ichida joylashgan shartli if bloki ichida hero.attack(enemy) metodini chaqirish taqiqlanadi",
      "enemy o'zgaruvchisi dushman obyektini bir takrorlanishdan ortiq saqlay olmaydi va Python uni avtomatik None qiladi"
    ],
    "answerKey": "b29dd0226e58b3ff"
  },
  {
    "id": 31,
    "question": "Что произойдет, если при вызове метода поиска врага забыть круглые скобки ()?",
    "question_uz": "Dushmanni qidirish metodini chaqirganda dumaloq qavslar () qo'yish unutilsa nima bo'ladi?",
    "code": "enemy = hero.findNearestEnemy\nif enemy:\n    hero.attack(enemy)",
    "answers": [
      "В переменную enemy запишется сама функция, а не враг, поэтому hero.attack(enemy) вызовет ошибку или не атакует",
      "Python автоматически подставит пустые скобки () при запуске и найдет ближайшего врага без каких-либо проблем",
      "Переменная enemy сразу получит значение None, поэтому условие if enemy: просто не сработает и ошибок не будет",
      "Код выдаст ошибку IndentationError на строке if enemy:, потому что методы без скобок нельзя проверять в условиях"
    ],
    "answers_uz": [
      "enemy o'zgaruvchisiga dushman emas, funksiyaning o'zi yoziladi, shuning uchun hero.attack(enemy) xato beradi yoki hujum qilmaydi",
      "Python ishga tushirishda bo'sh () qavslarni avtomatik qo'yadi va eng yaqin dushmanni hech qanday muammosiz topadi",
      "enemy o'zgaruvchisi darhol None qiymatini oladi, shuning uchun if enemy: sharti shunchaki ishlamaydi va xato bo'lmaydi",
      "Kod if enemy: qatorida IndentationError xatosini beradi, chunki qavssiz metodlarni shartlarda tekshirib bo'lmaydi"
    ],
    "answerKey": "827c8cbfb0c6edd0"
  },
  {
    "id": 32,
    "question": "Сколько раз герой скажет \"Привет\" при выполнении этого цикла?",
    "question_uz": "Ushbu sikl bajarilganda qahramon \"Привет\" so'zini necha marta aytadi?",
    "code": "count = 3\nwhile count > 0:\n    hero.say(\"Привет\")\n    count -= 1",
    "answers": [
      "Ровно 3 раза: при значениях счетчика 3, 2 и 1, а когда count станет равен 0, условие станет ложным",
      "Ровно 4 раза: цикл также выполнится при count == 0, потому что проверка происходит только после hero.say()",
      "Ровно 2 раза: при первом шаге count сразу уменьшается до 2, а значение 1 пропускается при выходе",
      "Бесконечное число раз: оператор -= 1 уменьшает переменную только внутри одной итерации, не меняя условие"
    ],
    "answers_uz": [
      "Roppa-rosa 3 marta: hisoblagich 3, 2 va 1 bo'lganda, count 0 ga tenglashganda esa shart yolg'on bo'ladi",
      "Roppa-rosa 4 marta: sikl count == 0 bo'lganda ham bajariladi, chunki tekshiruv faqat hero.say() dan keyin bo'ladi",
      "Roppa-rosa 2 marta: birinchi qadamda count darhol 2 gacha kamayadi, 1 qiymati esa chiqishda o'tkazib yuboriladi",
      "Cheksiz marta: -= 1 operatori o'zgaruvchini faqat bitta takrorlanish ichida kamaytiradi, shartni o'zgartirmaydi"
    ],
    "answerKey": "0b0befe81b63c931"
  },
  {
    "id": 33,
    "question": "В чем синтаксическая ошибка в этой строке проверки имени предмета?",
    "question_uz": "Buyum nomini tekshiruvchi ushbu qatordagi sintaksis xatosi nimada?",
    "code": "item = hero.findNearestItem()\nif item and item.type == gem:\n    hero.moveXY(item.pos.x, item.pos.y)",
    "answers": [
      "Слово gem написано без кавычек, поэтому Python ищет переменную gem вместо строки \"gem\" и выдаст NameError",
      "Свойство item.type нельзя сравнивать через ==, так как для типов предметов используется только оператор is",
      "После двоеточия в конце строки if нельзя сразу на следующей строке вызывать hero.moveXY с отступом",
      "Между item и item.type нельзя ставить and, потому что в Python для проверки свойств требуется оператор or"
    ],
    "answers_uz": [
      "gem so'zi qo'shtirnoqsiz yozilgan, shuning uchun Python \"gem\" satri o'rniga gem o'zgaruvchisini qidiradi va NameError beradi",
      "item.type xususiyatini == orqali taqqoslab bo'lmaydi, chunki buyum turlari uchun faqat is operatori ishlatiladi",
      "if qatori oxiridagi ikki nuqtadan keyin darhol navbatdagi qatorda chekinish bilan hero.moveXY ni chaqirish mumkin emas",
      "item va item.type orasiga and qo'yib bo'lmaydi, chunki Python-da xususiyatlarni tekshirish uchun or operatori kerak"
    ],
    "answerKey": "82ee07dd77c79472"
  },
  {
    "id": 34,
    "question": "Что произойдет при выполнении кода, если hero.health = 40 и max_health = 40?",
    "question_uz": "Agar hero.health = 40 va max_health = 40 bo'lsa, kod bajarilganda nima sodir bo'ladi?",
    "code": "if hero.health < max_health:\n    hero.say(\"Нужно лечение\")\nelif hero.health == max_health:\n    hero.say(\"Здоровье полное\")",
    "answers": [
      "Сработает ветка elif и герой скажет \"Здоровье полное\", так как 40 не меньше 40, но ровно равно 40",
      "Сработает ветка if и герой скажет \"Нужно лечение\", потому что оператор < включает равенство двух чисел",
      "Ни одна из веток не выполнится, так как в конце всей конструкции отсутствует обязательный блок else:",
      "Герой произнесет обе фразы по очереди, так как после проверки if Python всегда проверяет и следующий elif"
    ],
    "answers_uz": [
      "elif tarmog'i ishlaydi va qahramon \"Здоровье полное\" deydi, chunki 40 soni 40 dan kichik emas, balki unga teng",
      "if tarmog'i ishlaydi va qahramon \"Нужно лечение\" deydi, chunki < operatori ikki sonning tengligini ham o'z ichiga oladi",
      "Hech bir tarmoq bajarilmaydi, chunki butun konstruksiya oxirida majburiy else: bloki mavjud emas",
      "Qahramon ikkala iborani ham navbat bilan aytadi, chunki if tekshiruvidan keyin Python doimo keyingi elif ni ham tekshiradi"
    ],
    "answerKey": "eeeb488eb50de0a3"
  },
  {
    "id": 35,
    "question": "Когда герой будет атаковать врага в следующем условии?",
    "question_uz": "Quyidagi shartda qahramon qachon dushmanga hujum qiladi?",
    "code": "if enemy and (enemy.type == \"archer\" or enemy.type == \"thrower\"):\n    hero.attack(enemy)",
    "answers": [
      "Когда враг найден И его тип — либо \"archer\", либо \"thrower\" (скобки объединяют два варианта типа)",
      "Только когда у одного и того же врага одновременно два типа: и \"archer\", и \"thrower\" в свойстве type",
      "Даже если enemy равен None, но где-то ранее на уровне уже встречался враг с типом \"thrower\"",
      "Только когда на карте вообще нет ни \"archer\", ни \"thrower\", а рядом стоит другой тип врага"
    ],
    "answers_uz": [
      "Dushman topilganda VA uning turi \"archer\" yoki \"thrower\" bo'lganda (qavslar ikkita tur variantini birlashtiradi)",
      "Faqat bitta dushmanning type xususiyatida bir vaqtning o'zida ikkita tur — ham \"archer\", ham \"thrower\" bo'lgandagina",
      "Hatto enemy None ga teng bo'lsa ham, agar darajada ilgari \"thrower\" turidagi dushman uchragan bo'lsa",
      "Faqat xaritada umuman na \"archer\", na \"thrower\" bo'lmaganda va yonida boshqa turdagi dushman turganda"
    ],
    "answerKey": "6fe7780bfc8cc724"
  },
  {
    "id": 36,
    "question": "Что изменится, если убрать скобки в этом условии?",
    "question_uz": "Ushbu shartdagi qavslar olib tashlansa nima o'zgaradi?",
    "code": "if enemy and enemy.type == \"archer\" or enemy.type == \"thrower\":\n    hero.attack(enemy)",
    "answers": [
      "Если enemy равен None, правая часть после or все равно проверит enemy.type == \"thrower\" и вызовет ошибку",
      "Ничего не изменится, потому что в Python оператор and всегда объединяет все условия после or в одну группу",
      "Код перестанет атаковать врагов типа \"archer\" и будет реагировать только на врагов с типом \"thrower\"",
      "Возникнет ошибка SyntaxError, так как комбинировать and и or в одном условии if без скобок запрещено"
    ],
    "answers_uz": [
      "Agar enemy None ga teng bo'lsa, or dan keyingi o'ng qism baribir enemy.type == \"thrower\" ni tekshirib xato beradi",
      "Hech narsa o'zgarmaydi, chunki Python-da and operatori doimo or dan keyingi barcha shartlarni bitta guruhga birlashtiradi",
      "Kod \"archer\" turidagi dushmanlarga hujum qilishni to'xtatadi va faqat \"thrower\" turidagi dushmanlarga javob beradi",
      "SyntaxError xatosi yuzaga keladi, chunki bitta if shartida qavslarsiz and va or ni birga ishlatish taqiqlangan"
    ],
    "answerKey": "f89deaa47c0e8745"
  },
  {
    "id": 37,
    "question": "Что выведет герой в конце этого фрагмента?",
    "question_uz": "Ushbu kod parchasi oxirida qahramon nima chiqaradi?",
    "code": "coins = 4\nif coins > 5:\n    coins += 10\nelif coins == 4:\n    coins += 2\nhero.say(coins)",
    "answers": [
      "Число 6: условие coins > 5 ложно, срабатывает elif coins == 4, и переменная увеличивается на 2",
      "Число 16: сначала переменная получает +10, а затем еще +2 в следующей ветке elif",
      "Число 14: ветка if выполняется всегда, когда переменная coins объявлена до начала проверки",
      "Число 4: ветка elif изменяет копию числа внутри условия, но не меняет саму переменную coins"
    ],
    "answers_uz": [
      "6 sonini: coins > 5 sharti yolg'on, elif coins == 4 ishlaydi va o'zgaruvchi 2 ga oshadi",
      "16 sonini: avval o'zgaruvchiga +10 qo'shiladi, so'ng keyingi elif tarmog'ida yana +2 qo'shiladi",
      "14 sonini: tekshiruv boshlanishidan oldin coins o'zgaruvchisi e'lon qilingan bo'lsa if tarmog'i doim bajariladi",
      "4 sonini: elif tarmog'i shart ichidagi son nusxasini o'zgartiradi, lekin coins o'zgaruvchisining o'zini o'zgartirmaydi"
    ],
    "answerKey": "d0598a49be7cc116"
  },
  {
    "id": 38,
    "question": "Для чего используется оператор break внутри цикла while True:?",
    "question_uz": "while True: sikli ichida break operatori nima uchun ishlatiladi?",
    "code": "while True:\n    item = hero.findNearestItem()\n    if not item:\n        break\n    hero.moveXY(item.pos.x, item.pos.y)",
    "answers": [
      "Чтобы немедленно выйти из бесконечного цикла, как только на карте не останется ни одного предмета",
      "Чтобы пропустить только текущую итерацию цикла и сразу перейти к следующей проверке ближайшего предмета",
      "Чтобы поставить игру на паузу на одну секунду, пока на карте не появится новый предмет для сбора",
      "Чтобы перезапустить цикл while True: с самой первой строки, не доходя до команды hero.moveXY()"
    ],
    "answers_uz": [
      "Xaritada birorta ham buyum qolmagan zahoti cheksiz sikldan darhol chiqib ketish uchun",
      "Siklning faqat joriy takrorlanishini o'tkazib yuborish va darhol navbatdagi buyum tekshiruviga o'tish uchun",
      "Xaritada yig'ish uchun yangi buyum paydo bo'lguncha o'yinni bir soniyaga pauza qilib turish uchun",
      "hero.moveXY() buyrug'iga yetmasdan while True: siklini eng birinchi qatordan qayta ishga tushirish uchun"
    ],
    "answerKey": "a8e59eca59388557"
  },
  {
    "id": 39,
    "question": "В чем ошибка в этом условии проверки двух разных врагов?",
    "question_uz": "Ikki xil dushmanni tekshiruvchi ushbu shartdagi xato nimada?",
    "code": "if enemy and enemy.type == \"ogre\" or \"brawler\":\n    hero.attack(enemy)",
    "answers": [
      "Непустая строка \"brawler\" после or всегда истинна, поэтому условие сработает даже если enemy равен None",
      "Строку \"brawler\" нельзя ставить второй после \"ogre\", потому что в алфавитном порядке \"b\" идет раньше \"o\"",
      "Условие никогда не станет истинным, так как оператор or требует, чтобы оба значения были равны False",
      "Python выдаст SyntaxError на слове \"brawler\", так как сравнивать текст с помощью == и or в одной строке нельзя"
    ],
    "answers_uz": [
      "or dan keyingi bo'sh bo'lmagan \"brawler\" satri doimo rost, shuning uchun shart hatto enemy None bo'lganda ham ishlaydi",
      "\"brawler\" satrini \"ogre\" dan keyin ikkinchi qilib qo'yib bo'lmaydi, chunki alifbo tartibida \"b\" harfi \"o\" dan oldin keladi",
      "Shart hech qachon rost bo'lmaydi, chunki or operatori ikkala qiymatning ham False ga teng bo'lishini talab qiladi",
      "Python \"brawler\" so'zida SyntaxError beradi, chunki bir qatorda == va or yordamida matnni taqqoslab bo'lmaydi"
    ],
    "answerKey": "78c45b6730db8b88"
  },
  {
    "id": 40,
    "question": "Что сделает этот код, если рядом нет ни одного врага (enemy == None)?",
    "question_uz": "Agar atrofda birorta ham dushman bo'lmasa (enemy == None), ushbu kod nima qiladi?",
    "code": "enemy = hero.findNearestEnemy()\nif not enemy:\n    hero.moveXY(10, 10)\nelse:\n    hero.attack(enemy)",
    "answers": [
      "Выражение not enemy станет истинным (True), и герой спокойно пойдет в точку (10, 10)",
      "Выражение not enemy станет ложным, и герой попытается атаковать пустое значение None с ошибкой",
      "Оператор not вызовет ошибку TypeError, потому что его нельзя применять к переменной, содержащей None",
      "Герой сначала атакует пустое место, а затем выполнит обе ветки и пойдет в точку (10, 10)"
    ],
    "answers_uz": [
      "not enemy ifodasi rost (True) bo'ladi va qahramon xotirjam ravishda (10, 10) nuqtasiga boradi",
      "not enemy ifodasi yolg'on bo'ladi va qahramon bo'sh None qiymatiga hujum qilishga urinib xato beradi",
      "not operatori TypeError xatosini chaqiradi, chunki uni tarkibida None bo'lgan o'zgaruvchiga qo'llab bo'lmaydi",
      "Qahramon avval bo'sh joyga hujum qiladi, keyin esa ikkala tarmoqni ham bajarib (10, 10) nuqtasiga boradi"
    ],
    "answerKey": "3c9c919724e48662"
  },
  {
    "id": 41,
    "question": "Почему строка hero.say(\"Конец\") в этом коде выполнится на каждом шаге цикла?",
    "question_uz": "Nima uchun ushbu kodda hero.say(\"Конец\") qatori siklning har bir qadamida bajariladi?",
    "code": "while True:\n    enemy = hero.findNearestEnemy()\n    if enemy:\n        hero.attack(enemy)\n    hero.say(\"Конец\")",
    "answers": [
      "Потому что hero.say(\"Конец\") имеет такой же отступ, как строка enemy = ..., значит она находится внутри цикла while",
      "Потому что метод hero.say() в Python игнорирует любые отступы и выполняется всегда вне зависимости от цикла",
      "Потому что блок if enemy: автоматически повторяет все строки, которые написаны сразу под ним в файле",
      "Потому что команда hero.attack(enemy) всегда принудительно вызывает hero.say(\"Конец\") после удара по врагу"
    ],
    "answers_uz": [
      "Chunki hero.say(\"Конец\") qatori enemy = ... qatori bilan bir xil chekinishga ega, demak u while sikli ichida joylashgan",
      "Chunki Python-da hero.say() metodi har qanday chekinishni e'tiborsiz qoldiradi va sikldan qat'i nazar doimo bajariladi",
      "Chunki if enemy: bloki faylda undan darhol keyin yozilgan barcha qatorlarni avtomatik ravishda takrorlaydi",
      "Chunki hero.attack(enemy) buyrug'i dushmanga zarba bergandan keyin doimo hero.say(\"Конец\") ni majburan chaqiradi"
    ],
    "answerKey": "6dfb097a424731fd"
  },
  {
    "id": 42,
    "question": "Какой код корректно проверит, что здоровье героя меньше 50 И при этом у него есть щит (has_shield == True)?",
    "question_uz": "Qaysi kod qahramon sog'lig'i 50 dan kamligini VA shu bilan birga unda qalqon borligini (has_shield == True) to'g'ri tekshiradi?",
    "answers": [
      "if hero.health < 50 and has_shield:\n    hero.shield()",
      "if hero.health < 50 or has_shield:\n    hero.shield()",
      "if hero.health <= 50 and not has_shield:\n    hero.shield()",
      "if hero.health > 50 and has_shield:\n    hero.shield()"
    ],
    "answers_uz": [
      "if hero.health < 50 and has_shield:\n    hero.shield()",
      "if hero.health < 50 or has_shield:\n    hero.shield()",
      "if hero.health <= 50 and not has_shield:\n    hero.shield()",
      "if hero.health > 50 and has_shield:\n    hero.shield()"
    ],
    "answerKey": "11a57dd5269426bc"
  },
  {
    "id": 43,
    "question": "Что произойдет при выполнении этого фрагмента с двумя одинаковыми if вместо elif?",
    "question_uz": "elif o'rniga ikkita bir xil if ishlatilgan ushbu kod parchasi bajarilganda nima sodir bo'ladi?",
    "code": "power = 100\nif power >= 50:\n    hero.say(\"Сильный\")\nif power >= 80:\n    hero.say(\"Очень сильный\")",
    "answers": [
      "Герой скажет обе фразы подряд (\"Сильный\" и \"Очень сильный\"), так как оба отдельных if истинны для 100",
      "Герой скажет только \"Сильный\", потому что второе условие if игнорируется сразу после срабатывания первого",
      "Герой скажет только \"Очень сильный\", так как Python автоматически выбирает условие с большим числом 80",
      "Возникнет ошибка синтаксиса, так как два оператора if подряд без elif между ними в Python использовать нельзя"
    ],
    "answers_uz": [
      "Qahramon ikkala iborani ham ketma-ket aytadi (\"Сильный\" va \"Очень сильный\"), chunki 100 uchun ikkala alohida if ham rost",
      "Qahramon faqat \"Сильный\" deydi, chunki birinchi shart ishlagandan so'ng ikkinchi if sharti darhol e'tiborsiz qoldiriladi",
      "Qahramon faqat \"Очень сильный\" deydi, chunki Python avtomatik ravishda katta 80 soni bor shartni tanlaydi",
      "Sintaksis xatosi yuzaga keladi, chunki Python-da orasida elif bo'lmasdan ketma-ket ikkita if operatorini ishlatib bo'lmaydi"
    ],
    "answerKey": "a668f6e0115adb6f"
  },
  {
    "id": 44,
    "question": "В чем ошибка в вычислении расстояния до предмета на этой строке?",
    "question_uz": "Ushbu qatorda buyumgacha bo'lgan masofani hisoblashdagi xato nimada?",
    "code": "item = hero.findNearestItem()\nif item and hero.distanceTo(item.pos) < 10:\n    hero.moveXY(item.pos.x, item.pos.y)",
    "answers": [
      "Метод hero.distanceTo() ожидает сам объект (item), а не его позицию item.pos, поэтому передача item.pos неверна",
      "Метод hero.distanceTo() работает исключительно с врагами (enemy) и вообще не может измерять дистанцию до монет",
      "После знака < нельзя ставить число 10, потому что дистанция до предметов измеряется только в дробных числах",
      "Внутри блока if нельзя вызывать hero.moveXY(), если в условии уже использовался метод hero.distanceTo()"
    ],
    "answers_uz": [
      "hero.distanceTo() metodi pozitsiya item.pos ni emas, balki obyektning o'zini (item) kutadi, shuning uchun item.pos berish noto'g'ri",
      "hero.distanceTo() metodi faqat dushmanlar (enemy) bilan ishlaydi va tangalargacha bo'lgan masofani umuman o'lchay olmaydi",
      "< belgisidan keyin 10 sonini qo'yib bo'lmaydi, chunki buyumlargacha bo'lgan masofa faqat kasr sonlarda o'lchanadi",
      "Agar shartda hero.distanceTo() metodi ishlatilgan bo'lsa, if bloki ichida hero.moveXY() ni chaqirish mumkin emas"
    ],
    "answerKey": "0b447f03eb85154e"
  },
  {
    "id": 45,
    "question": "Какое значение окажется в переменной total после выполнения всех строк кода?",
    "question_uz": "Kodning barcha qatorlari bajarilgandan so'ng total o'zgaruvchisida qanday qiymat bo'ladi?",
    "code": "total = 10\nbonus = 5\nif total >= 10:\n    total = total + bonus\ntotal -= 3",
    "answers": [
      "Значение 12: сначала 10 + 5 даст 15 внутри блока if, а затем строка total -= 3 вычтет 3 и получится 12",
      "Значение 7: условие total >= 10 потребует строго больше 10, поэтому к 10 не прибавится 5, а затем вычтется 3",
      "Значение 15: строка total -= 3 не имеет отступа, поэтому Python выполнит ее раньше блока if и перекроет результатом",
      "Значение 2: переменная total внутри блока if заменится значением bonus (5), а затем из 5 вычтется 3"
    ],
    "answers_uz": [
      "12 qiymati: avval if bloki ichida 10 + 5 amali 15 ni beradi, keyin total -= 3 qatori 3 ni ayiradi va 12 chiqadi",
      "7 qiymati: total >= 10 sharti 10 dan qat'iy katta bo'lishni talab qiladi, shuning uchun 10 ga 5 qo'shilmaydi va 3 ayriladi",
      "15 qiymati: total -= 3 qatorida chekinish yo'q, shuning uchun Python uni if blokidan oldin bajaradi va natija yopiladi",
      "2 qiymati: if bloki ichida total o'zgaruvchisi bonus (5) qiymati bilan almashadi, so'ngra 5 dan 3 ayriladi"
    ],
    "answerKey": "8a484f86647eacb9"
  }
];
