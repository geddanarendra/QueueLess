/**
 * Calculates estimated wait time in minutes and formatted string.
 * @param {number} patientsAhead - Number of patients waiting ahead
 * @param {number} avgConsultationTime - Average time per consultation in minutes (default: 10)
 * @returns {{ totalMinutes: number, formatted: string }}
 */
export const calculateWaitTime = (patientsAhead = 0, avgConsultationTime = 10) => {
  const totalMinutes = Math.max(0, patientsAhead * avgConsultationTime);

  if (totalMinutes === 0) {
    return { totalMinutes: 0, formatted: 'Ready / Next' };
  }

  if (totalMinutes < 60) {
    return { totalMinutes, formatted: `${totalMinutes} min` };
  }

  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return {
    totalMinutes,
    formatted: mins > 0 ? `${hours} hr ${mins} min` : `${hours} hr`,
  };
};
