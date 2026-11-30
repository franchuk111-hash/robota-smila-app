# Спека: сайт без новых вакансий («засуха»)

Дата: 2026-11-30 · Контекст: `product.md` (раздел «Данные о вакансиях»).

## Проблема (проверено 2026-11-30)
- `lib/vacancy-lifecycle.ts`: вакансия без `validThrough` показывается 30 дней от `date`.
- Новых вакансий нет с 2026-11-20 (DCZ закрыт антиботом, обход запрещён).
- Страницы `force-dynamic`, список считается на каждый запрос. Расчёт по `data/*.json` и этому правилу: в списке 121 вакансия на 30.11, 80 на 07.12, 42 на 14.12, **0 на 20.12**.
- Последствия: пустые главная, `/vakansii` и посадочные (`components/LandingPage.tsx` берёт «похожие» из того же пустого `VACANCIES`), все страницы вакансий получают `noindex`, разметка JobPosting исчезает.

## Решение
1. `lib/data.ts`: `getRecentArchivedVacancies(now = Date.now(), limit = 6)`: самые свежие по `date` вакансии из `ALL_VACANCIES`, которые уже не проходят `isListedVacancy`, без дублей (`duplicateVacancyTargets`), без `SEED_VACANCIES`.
2. `components/VacancyDrought.tsx` (серверный): показывается, когда активных меньше `DROUGHT_THRESHOLD = 10`. Содержит:
   - честный текст: нові вакансії з центру зайнятості тимчасово не надходять, шукаємо інше джерело;
   - CTA: Telegram-группа @robota_smila_ua (через существующий `/go/*`, если он есть, иначе прямая ссылка), `/rabotodavtsyam` («Розмістіть вакансію»), `/kalendar/2027`, `/zarplatomir`;
   - блок «Нещодавні оголошення (архів)»: до 6 карточек из п.1 с пометкой «перевірте актуальність у першоджерелі». Без JobPosting.
3. Подключить блок на `/`, `/vakansii` и в `LandingPage` (вместо пустого «related»).
4. Текст блока украинский, без длинного тире, без цифр, которых нет в данных.

## Не делаем
- Не продлеваем `date` и не ставим `validThrough` задним числом: это обман соискателя и Google.
- Не показываем демо-вакансии `SEED_VACANCIES`.
- Не трогаем `noindex` у архивных вакансий и правило 30 дней.
- Не ищем обход DCZ. Новый источник вакансий: отдельная спека после решения владельца.

## Допущения (решено без владельца, можно поменять)
- Порог 10 активных вакансий.
- Страницы-хабы (`/vakansii`, посадочные) остаются в индексе: блок даёт им полезное содержимое.

## Тесты
`scripts/vacancy-drought.test.ts` с фиксированным `now`:
- `now = 2026-12-21`: `getActiveVacancies` пуст, `getRecentArchivedVacancies` даёт 6 записей по убыванию `date`, ни одна не проходит `isListedVacancy`, нет id из `SEED_VACANCIES`.
- `now = 2026-11-30`: активных ≥ 10, блок не нужен.

## /goal
```
/goal Реализовать спеку docs/superpowers/specs/2026-11-30-vacancy-drought-design.md (блок VacancyDrought + getRecentArchivedVacancies + тест). Готово, когда: npm test зелёный и включает scripts/vacancy-drought.test.ts; npx tsc --noEmit, node scripts/release-guard.mjs и npm run build проходят; локально next start отдаёт 200 на /, /vakansii, /robota-bez-dosvidu; в тексте блока нет «—»; JobPosting на архивных карточках отсутствует. Не трогать: правило 30 дней, даты вакансий, SEED_VACANCIES, .github/workflows. Релиз: да, после зелёных гейтов через gh workflow run sync-vacancies.yml --ref main -f refresh_vacancies=false, затем проверка прод-URL; до 2026-12-07.
```
