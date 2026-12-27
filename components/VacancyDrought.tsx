import Link from "next/link";
import { DROUGHT_THRESHOLD, dateFmt, getRecentArchivedVacancies, type Vacancy } from "@/lib/data";
import { OUTBOUND_DESTINATIONS, OUTBOUND_REL, getOutboundHref } from "@/lib/outbound-links";

// Shown while the vacancy source is down (product.md): honest status, next steps, a short archive.
export default function VacancyDrought({ active, source }: { active: Vacancy[]; source: string }) {
  if (active.length >= DROUGHT_THRESHOLD) return null;
  const archived = getRecentArchivedVacancies();
  return (
    <section className="seo-text" aria-labelledby="vacancy-drought" data-nosnippet>
      <h2 id="vacancy-drought">Нових вакансій зараз мало</h2>
      <p>
        Нові вакансії з центру зайнятості тимчасово не надходять на сайт. Ми шукаємо інше джерело
        і додаємо оголошення, які надсилають роботодавці Сміли.
      </p>
      <p style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <a className="btn tg-apply" href={getOutboundHref(OUTBOUND_DESTINATIONS["telegram-channel"], source)} target="_blank" rel={OUTBOUND_REL}>
          Вакансії в Telegram
        </a>
        <Link className="btn ghost" href="/rabotodavtsyam">Розмістити вакансію</Link>
      </p>
      <p>
        Поки що корисне: <Link href="/kalendar/2027">виробничий календар 2027</Link> ·{" "}
        <Link href="/zarplatomir">зарплатомір Сміли</Link>
      </p>
      {archived.length > 0 && (
        <>
          <h3>Нещодавні оголошення (архів)</h3>
          <p>Термін показу цих оголошень минув. Перш ніж звертатися, перевірте актуальність у першоджерелі.</p>
          <ul>
            {archived.map((v) => (
              <li key={v.id}>
                <Link href={`/vakansiya/${v.id}`}>{v.title}</Link>, {v.company}, {dateFmt(v.date)}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
