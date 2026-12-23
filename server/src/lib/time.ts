// All slot times are in Dhaka time (UTC+6, no daylight saving).
const DHAKA_OFFSET_HOURS = 6;

// Today's date in Dhaka as "YYYY-MM-DD". The en-CA locale formats dates exactly like that.
export const todayInDhaka = () => {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());
};

export const currentHourInDhaka = () => {
  const hour = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', hourCycle: 'h23' }).format(
    new Date(),
  );
  return Number(hour);
};

// "2026-12-24" + 1 day -> "2026-12-25". Done in UTC so the date never shifts.
export const addDays = (date: string, days: number) => {
  const d = new Date(`${date}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

// A "YYYY-MM-DD" string to the Date that Prisma stores in a @db.Date column.
export const toDbDate = (date: string) => new Date(`${date}T00:00:00.000Z`);

// A @db.Date value back to "YYYY-MM-DD".
export const fromDbDate = (date: Date) => date.toISOString().slice(0, 10);

// The real moment a slot ends, e.g. 2026-12-24 at 18:00 Dhaka ends at 19:00 Dhaka = 13:00 UTC.
export const slotEndTime = (date: Date, startHour: number) => {
  const endUtcMs = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    startHour + 1 - DHAKA_OFFSET_HOURS,
  );
  return new Date(endUtcMs);
};

// 18 -> "6:00 PM - 7:00 PM"
export const slotLabel = (startHour: number) => {
  const format = (hour: number) => {
    const h = hour % 24;
    const suffix = h < 12 ? 'AM' : 'PM';
    const twelve = h % 12 === 0 ? 12 : h % 12;
    return `${twelve}:00 ${suffix}`;
  };
  return `${format(startHour)} - ${format(startHour + 1)}`;
};
