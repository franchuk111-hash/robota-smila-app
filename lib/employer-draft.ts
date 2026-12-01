import { vacancyCategory } from './vacancy-category';

export function parseSalary(text: string): [number, number] {
  const nums = (text.replace(/(\d)[\s ](?=\d{3}(?!\d))/g, '$1').match(/\d+/g) ?? []).map(Number).slice(0, 2);
  if (!nums.length) return [0, 0];
  const [lo, hi = lo] = nums;
  return [Math.min(lo, hi), Math.max(lo, hi)];
}

// Draft for `npm run add-vacancy`. Deliberately no name or phone: personal data never goes to the repo.
export function employerDraft(data: { vacancy: string; company: string; message: string }) {
  const m = data.message.match(/^Зарплата:\s*(.*?)\.\s([\s\S]*)$/);
  const salaryText = m ? m[1] : '';
  const short = (m ? m[2] : data.message).trim();
  return {
    title: data.vacancy, company: data.company, salary: parseSalary(salaryText),
    cat: vacancyCategory(data.vacancy).cat, type: 'OTHER',
    schedule: 'Уточнюйте у роботодавця', district: 'Уточнюйте у роботодавця', exp: false,
    short, duties: [] as string[], req: [] as string[], offer: [] as string[], source: 'Заявка роботодавця',
  };
}
