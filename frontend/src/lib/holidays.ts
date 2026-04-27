/**
 * Calcula a data da Páscoa para um determinado ano usando o algoritmo de Meeus/Lilius.
 */
function getEaster(year: number): Date {
  const f = Math.floor;
  const a = year % 19;
  const b = f(year / 100);
  const c = year % 100;
  const d = f(b / 4);
  const e = b % 4;
  const g = f((8 * b + 13) / 25);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = f(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = f((a + 11 * h + 19 * l) / 433);
  const month = f((h + l - 7 * m + 90) / 25);
  const day = (h + l - 7 * m + 114) % 31 + 1;

  return new Date(year, month - 1, day);
}

export type Holiday = {
  date: string;
  name: string;
};

export function getHolidays(year: number): Holiday[] {
  const easter = getEaster(year);
  
  const addDays = (baseDate: Date, days: number): string => {
    const date = new Date(baseDate);
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
  };

  const holidays: Holiday[] = [
    // Feriados Fixos Nacionais
    { date: `${year}-01-01`, name: "Confraternização Universal" },
    { date: `${year}-04-21`, name: "Tiradentes" },
    { date: `${year}-05-01`, name: "Dia do Trabalho" },
    { date: `${year}-09-07`, name: "Independência do Brasil" },
    { date: `${year}-10-12`, name: "Nossa Senhora Aparecida" },
    { date: `${year}-11-02`, name: "Finados" },
    { date: `${year}-11-15`, name: "Proclamação da República" },
    { date: `${year}-11-20`, name: "Dia da Consciência Negra" },
    { date: `${year}-12-25`, name: "Natal" },

    // Feriado Estadual RS
    { date: `${year}-09-20`, name: "Dia do Gaúcho (Revolução Farroupilha)" },

    // Feriados Móveis
    { date: addDays(easter, -47), name: "Carnaval" },
    { date: addDays(easter, -2), name: "Sexta-feira Santa" },
    { date: addDays(easter, 0), name: "Páscoa" },
    { date: addDays(easter, 60), name: "Corpus Christi" },
  ];

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
