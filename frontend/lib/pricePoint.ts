/**
 * One point of a record's price series, as shipped to the chart and the
 * history table on the record page.
 *
 * Only the timestamp travels; the labels are formatted where they render.
 * Each point used to carry its date three times ("14/04", "14/04/2026, 15:03"
 * for the chart and the same again for the table), and every byte of it is
 * stored twice per ISR write — once in the HTML, once in the .rsc payload.
 */
export type PricePoint = {
  /** Observation time, epoch milliseconds. */
  t: number;
  valor: number;
};

// Fixed zone, so the server render and the browser agree no matter where the
// visitor is.
const BRT = "America/Sao_Paulo";

/** "14/04" — chart axis labels. */
export const fmtDiaMes = (t: number) =>
  new Date(t).toLocaleDateString("pt-BR", { timeZone: BRT, day: "2-digit", month: "2-digit" });

/** "14/04/2026, 15:03" — chart tooltip and history table. */
export const fmtDataHora = (t: number) => {
  const d = new Date(t);
  return `${d.toLocaleDateString("pt-BR", { timeZone: BRT })}, ${d.toLocaleTimeString("pt-BR", {
    timeZone: BRT,
    hour: "2-digit",
    minute: "2-digit",
  })}`;
};
