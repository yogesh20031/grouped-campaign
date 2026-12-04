import dayjs from "dayjs";

export const calendarQuickSelectOptions = [
  {
    label: "Last 7 days",
    value: {
      from: dayjs().subtract(6, "day").toDate(),
      to: new Date(),
    },
  },
  {
    label: "Last 14 days",
    value: {
      from: dayjs().subtract(14, "day").toDate(),
      to: new Date(),
    },
  },
];
