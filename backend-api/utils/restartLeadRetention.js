function addCalendarMonths(date, months) {
  const result = new Date(date);
  if (Number.isNaN(result.getTime()) || !Number.isInteger(months)) {
    throw new TypeError('Fecha o número de meses inválido');
  }
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result;
}

module.exports = { addCalendarMonths };
