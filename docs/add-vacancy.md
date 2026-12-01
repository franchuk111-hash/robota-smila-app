# Вакансія із заявки роботодавця

1. Заявка з `/rabotodavtsyam` приходить адміну в Telegram. Під нею блок «Чернетка для add-vacancy» з JSON. Телефону та імені в чернетці немає.
2. Зателефонуйте роботодавцю. Уточніть і виправте в чернетці: `salary` (`[0,0]`, якщо зарплату не вказали), `cat`, `type` (`FULL_TIME`, `PART_TIME`, `SHIFT` або `OTHER`), `schedule`, `district`, `exp`, списки `duties`, `req`, `offer`. Якщо чернетка написала «див. Повідомлення вище», перенесіть опис у `short`. Телефон для кандидатів додавайте лише за згодою роботодавця.
3. Збережіть JSON у файл поза репозиторієм, наприклад `~/draft.json`, і запустіть `npm run add-vacancy -- ~/draft.json`. Скрипт перевірить поля й допише вакансію в `data/manual-vacancies.json`.
4. `npm test`, потім commit і push у `main`.
5. Push запускає оновлення з ДЦЗ, яке зараз падає на 403 до деплою. Це очікувано. Реліз робіть вручну: `gh workflow run sync-vacancies.yml --ref main -f refresh_vacancies=false`. Перевірка parity пропускає нові вакансії лише з `data/manual-vacancies.json`, id нової вакансії з'явиться в `reports/live-vacancy-parity.json` у полі `added`.
6. Відкрийте `/vakansii` і сторінку вакансії на сайті.
