import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Catalog from "@/components/Catalog";
import { getActiveVacancies, CATEGORIES } from "@/lib/data";
import VacancyDrought from "@/components/VacancyDrought";
import { itemListLd } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Вакансії у Смілі — зарплати, графік, пошук роботи",
  description:
    "Усі вакансії у Смілі в одному каталозі. Знайдіть роботу за професією, зарплатою та графіком, перевірте вимоги та спосіб відгуку в оголошенні роботодавця.",
  alternates: { canonical: "/vakansii" },
};

export default async function VakansiiPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string | string[]; type?: string | string[]; exp?: string }>;
}) {
  const VACANCIES = getActiveVacancies();
  await searchParams;
  const recent = [...VACANCIES]
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    .slice(0, 25);
  return (
    <>
      <Header />
      <main>
      <Catalog
        vacancies={VACANCIES}
        categories={CATEGORIES}
        itemList={itemListLd(recent)}
      />
      <div className="container"><VacancyDrought active={VACANCIES} source="vakansii" /></div>
            </main>
<Footer />
    </>
  );
}

export const dynamic = "force-dynamic";
