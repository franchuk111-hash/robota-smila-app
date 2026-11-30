<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Пайплайн задач: product.md → Superpowers → спека → /goal

1. **product.md** (корень): что за продукт, для кого, метрики, релиз, гейты, границы. Читать перед каждой задачей. Не дублировать его в спеках, ссылаться.
2. **Superpowers**: `superpowers:brainstorming` превращает запрос владельца в дизайн, `superpowers:writing-plans` в пошаговый план с тестами. Владелец просит автономность: вопросы только там, где решение реально его (деньги, публикация, необратимое); остальное решать по product.md и фиксировать в спеке как допущение.
3. **Спеки**: `docs/superpowers/specs/YYYY-MM-DD-<тема>-design.md`, план рядом в `docs/superpowers/plans/`. Спека обязательно заканчивается разделом `## /goal`:
   ```
   /goal <одна фраза: что сделано> Готово, когда: <проверяемые условия: тесты, гейты из product.md, конкретные URL/ответы>. Не трогать: <границы>. Релиз: <да, ручной запуск refresh_vacancies=false | нет, только ветка>.
   ```
4. **/goal**: владелец (или агент по его команде) запускает строку из спеки. Агент пишет код по плану (TDD), гоняет гейты, коммитит в ветку. Публикация на прод только если в /goal написано «Релиз: да».

Спека без раздела /goal или с непроверяемым «Готово, когда» считается незаконченной.
