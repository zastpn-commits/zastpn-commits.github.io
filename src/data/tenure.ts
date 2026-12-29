export type TenureFormat = 'Навчання' | 'Основне місце' | 'Сумісництво' | 'ФОП';

export interface TenurePeriod {
  id: number;
  organization: string;
  role: string;
  format: TenureFormat;
  start: string; // YYYY-MM-DD
  end: string | null; // YYYY-MM-DD or null when ongoing
  ongoing: boolean;
  general: boolean;
  civilB: boolean;
  civilV: boolean;
  civilLaw: boolean;
  management: boolean;
  legal: boolean;
  note?: string;
}

export interface TenureYMD {
  years: number;
  months: number;
  days: number;
  calendarDays: number;
  periodsCount: number;
}

export const PFU_BASE = {
  date: '2026-10-31',
  years: 11,
  months: 7,
  days: 12,
} as const;

export const TENURE_PERIODS: TenurePeriod[] = [
  {
    id: 1,
    organization: 'СНУ імені Володимира Даля',
    role: 'Навчання на денній формі (бакалавр)',
    format: 'Навчання',
    start: '2013-09-01',
    end: '2017-06-16',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: false,
    legal: false,
  },
  {
    id: 2,
    organization: 'СНУ імені Володимира Даля',
    role: 'Лаборант кафедри всесвітньої історії та міжнародного права',
    format: 'Основне місце',
    start: '2014-10-01',
    end: '2015-06-26',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: false,
    legal: false,
    note: 'Накладається на навчання',
  },
  {
    id: 3,
    organization: 'СНУ імені Володимира Даля',
    role: 'Старший лаборант кафедри всесвітньої історії та історії України',
    format: 'Основне місце',
    start: '2015-07-01',
    end: '2015-12-31',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: false,
    legal: false,
  },
  {
    id: 4,
    organization: 'СНУ імені Володимира Даля',
    role: 'Старший лаборант кафедри всесвітньої історії та історії України',
    format: 'Основне місце',
    start: '2016-01-05',
    end: '2017-06-30',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: false,
    legal: false,
  },
  {
    id: 5,
    organization: 'СНУ імені Володимира Даля',
    role: 'Старший лаборант кафедри всесвітньої історії та історії України',
    format: 'Основне місце',
    start: '2017-07-03',
    end: '2017-08-31',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: false,
    legal: false,
  },
  {
    id: 6,
    organization: 'СНУ імені Володимира Даля',
    role: 'Навчання на денній формі (магістратура)',
    format: 'Навчання',
    start: '2017-09-01',
    end: '2019-01-31',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: false,
    legal: false,
  },
  {
    id: 7,
    organization: 'СНУ імені Володимира Даля',
    role: 'Старший лаборант кафедри всесвітньої історії та історії України',
    format: 'Сумісництво',
    start: '2017-09-01',
    end: '2017-09-20',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: false,
    legal: false,
    note: 'Накладається на магістратуру',
  },
  {
    id: 8,
    organization: 'СНУ імені Володимира Даля',
    role: 'Старший лаборант кафедри всесвітньої історії та історії України',
    format: 'Основне місце',
    start: '2017-09-21',
    end: '2018-08-31',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: false,
    legal: false,
    note: 'Накладається на магістратуру',
  },
  {
    id: 9,
    organization: 'ФОП Золотар Степан Андрійович',
    role: 'Підприємницька діяльність',
    format: 'ФОП',
    start: '2018-10-01',
    end: '2020-09-08',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: false,
    legal: false,
    note: 'Початок орієнтовно за сплатою ЄСВ',
  },
  {
    id: 10,
    organization: 'НАЗЯВО',
    role: 'Провідний фахівець',
    format: 'Основне місце',
    start: '2020-01-08',
    end: '2020-07-31',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: true,
    management: false,
    legal: false,
    note: 'Зараховується до стажу держслужби за законом',
  },
  {
    id: 11,
    organization: 'Мінреінтеграції',
    role: 'Державний експерт експертної групи',
    format: 'Основне місце',
    start: '2020-09-08',
    end: '2021-07-12',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: true,
    civilLaw: false,
    management: false,
    legal: false,
    note: 'Присяга 08.09.2020, 9 ранг',
  },
  {
    id: 12,
    organization: 'Мінреінтеграції',
    role: 'Державний експерт',
    format: 'Основне місце',
    start: '2021-07-13',
    end: '2021-08-31',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: true,
    civilLaw: false,
    management: false,
    legal: false,
  },
  {
    id: 13,
    organization: 'Мінреінтеграції',
    role: 'Директор директорату',
    format: 'Основне місце',
    start: '2021-09-01',
    end: '2022-05-31',
    ongoing: false,
    general: true,
    civilB: true,
    civilV: false,
    civilLaw: false,
    management: true,
    legal: false,
    note: '6 ранг державної служби',
  },
  {
    id: 14,
    organization: 'Мінреінтеграції',
    role: 'Директор департаменту',
    format: 'Основне місце',
    start: '2022-06-01',
    end: '2023-02-24',
    ongoing: false,
    general: true,
    civilB: true,
    civilV: false,
    civilLaw: false,
    management: true,
    legal: false,
  },
  {
    id: 15,
    organization: 'Представництво Президента України в АР Крим',
    role: 'Керівник відділу з питань деокупації та реінтеграції АРК',
    format: 'Основне місце',
    start: '2023-03-06',
    end: '2023-12-29',
    ongoing: false,
    general: true,
    civilB: true,
    civilV: false,
    civilLaw: false,
    management: true,
    legal: false,
  },
  {
    id: 16,
    organization: 'Державне агентство водних ресурсів України',
    role: 'Головний спеціаліст юридичного відділу',
    format: 'Основне місце',
    start: '2024-01-22',
    end: '2024-05-01',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: true,
    civilLaw: false,
    management: false,
    legal: true,
  },
  {
    id: 17,
    organization: 'Державне агентство водних ресурсів України',
    role: 'Начальник відділу моніторингу вод та адміністрування водного кадастру',
    format: 'Основне місце',
    start: '2024-05-02',
    end: '2024-12-09',
    ongoing: false,
    general: true,
    civilB: true,
    civilV: false,
    civilLaw: false,
    management: true,
    legal: false,
  },
  {
    id: 18,
    organization: 'НКЦПФР',
    role: 'Заступник директора департаменту – начальник відділу систематизації НПА юридичного департаменту',
    format: 'Основне місце',
    start: '2024-12-13',
    end: '2025-03-02',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: true,
    legal: true,
  },
  {
    id: 19,
    organization: 'НКЦПФР',
    role: 'Директор юридичного департаменту',
    format: 'Основне місце',
    start: '2025-03-03',
    end: '2025-03-03',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: true,
    legal: true,
  },
  {
    id: 20,
    organization: 'НКЦПФР',
    role: 'Директор департаменту правового забезпечення та внутрішнього комплаєнс контролю',
    format: 'Основне місце',
    start: '2025-03-04',
    end: '2025-12-12',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: true,
    legal: true,
  },
  {
    id: 21,
    organization: 'НКЦПФР',
    role: 'Директор департаменту правового розвитку',
    format: 'Основне місце',
    start: '2025-12-13',
    end: '2026-02-16',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: true,
    legal: true,
  },
  {
    id: 22,
    organization: 'НКЦПФР',
    role: 'Заступник директора департаменту правового розвитку',
    format: 'Основне місце',
    start: '2026-02-17',
    end: '2026-04-08',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: true,
    legal: true,
  },
  {
    id: 23,
    organization: 'ДП «Прозорро»',
    role: 'Начальник юридичного відділу',
    format: 'Основне місце',
    start: '2026-04-09',
    end: null,
    ongoing: true,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: true,
    legal: true,
    note: 'Триває',
  },
  {
    id: 24,
    organization: 'ТОВ «АРІФРУ»',
    role: 'Юрисконсульт (радник юридичний)',
    format: 'Сумісництво',
    start: '2026-06-23',
    end: '2026-09-30',
    ongoing: false,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: false,
    legal: true,
    note: 'Накладається на ДП «Прозорро»',
  },
  {
    id: 25,
    organization: 'ТОВ «АРІФРУ»',
    role: 'Начальник юридичного відділу',
    format: 'Сумісництво',
    start: '2026-10-01',
    end: null,
    ongoing: true,
    general: true,
    civilB: false,
    civilV: false,
    civilLaw: false,
    management: true,
    legal: true,
    note: 'Триває, накладається на ДП «Прозорро»',
  },
];

const MS_PER_DAY = 86_400_000;

export function parseUTCDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function addDaysUTC(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MS_PER_DAY);
}

/**
 * Exact Google Sheets DATEDIF(start, end, "Y" | "YM" | "MD") implementation in UTC.
 */
export function datedifYMD(start: Date, end: Date): { y: number; m: number; d: number } {
  if (end <= start) return { y: 0, m: 0, d: 0 };

  let y = end.getUTCFullYear() - start.getUTCFullYear();
  let m = end.getUTCMonth() - start.getUTCMonth();
  let d = end.getUTCDate() - start.getUTCDate();

  if (d < 0) {
    // Days in the month immediately preceding `end`
    const prevMonthLastDay = new Date(
      Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 0)
    ).getUTCDate();
    d += prevMonthLastDay;
    m -= 1;
  }

  if (m < 0) {
    m += 12;
    y -= 1;
  }

  return { y: Math.max(0, y), m: Math.max(0, m), d: Math.max(0, d) };
}

export function calcPeriodsTenure(
  periods: TenurePeriod[],
  predicate: (p: TenurePeriod) => boolean,
  asOfIso: string
): TenureYMD {
  const asOf = parseUTCDate(asOfIso);
  const matching = periods.filter(predicate);
  const intervals: Array<[number, number]> = [];

  for (const p of matching) {
    const s = parseUTCDate(p.start).getTime();
    if (s > asOf.getTime()) continue;
    const rawEnd = p.ongoing || !p.end ? asOf.getTime() : parseUTCDate(p.end).getTime();
    const e = Math.min(rawEnd, asOf.getTime());
    if (e >= s) intervals.push([s, e]);
  }

  if (intervals.length === 0) {
    return { years: 0, months: 0, days: 0, calendarDays: 0, periodsCount: 0 };
  }

  intervals.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const merged: Array<[number, number]> = [intervals[0]];
  for (let i = 1; i < intervals.length; i++) {
    const [s, e] = intervals[i];
    const last = merged[merged.length - 1];
    if (s <= last[1] + MS_PER_DAY) {
      if (e > last[1]) last[1] = e;
    } else {
      merged.push([s, e]);
    }
  }

  let sy = 0;
  let sm = 0;
  let sd = 0;
  let calendarDays = 0;

  for (const [sMs, eMs] of merged) {
    const sDate = new Date(sMs);
    const ePlus1 = new Date(eMs + MS_PER_DAY);
    const diff = datedifYMD(sDate, ePlus1);
    sy += diff.y;
    sm += diff.m;
    sd += diff.d;
    calendarDays += Math.round((eMs - sMs) / MS_PER_DAY) + 1;
  }

  const totM = sm + Math.floor(sd / 30);
  const years = sy + Math.floor(totM / 12);
  const months = totM % 12;
  const days = sd % 30;

  return { years, months, days, calendarDays, periodsCount: intervals.length };
}

export function calcInsuranceTenure(periods: TenurePeriod[], asOfIso: string): TenureYMD {
  const hasActive = periods.some((p) => p.ongoing);
  const baseDate = parseUTCDate(PFU_BASE.date);
  const asOf = parseUTCDate(asOfIso);

  let addY = 0;
  let addM = 0;
  let addD = 0;

  if (hasActive && asOf > baseDate) {
    const diff = datedifYMD(baseDate, asOf);
    addY = diff.y;
    addM = diff.m;
    addD = diff.d;
  }

  const rawD = PFU_BASE.days + addD;
  const rawM = PFU_BASE.months + addM + Math.floor(rawD / 30);
  const years = PFU_BASE.years + addY + Math.floor(rawM / 12);
  const months = rawM % 12;
  const days = rawD % 30;

  return { years, months, days, calendarDays: 0, periodsCount: 0 };
}
