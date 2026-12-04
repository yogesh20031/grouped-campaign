import dayjs from "dayjs";

export class DateUtils {
  static isPastDate(date: Date) {
    return dayjs(date).startOf("day").isBefore(dayjs().startOf("day"));
  }
  static isToday(date: Date) {
    return dayjs(date).startOf("day").isSame(dayjs().startOf("day"));
  }
}
