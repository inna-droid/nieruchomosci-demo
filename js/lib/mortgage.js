// Annuity (equal instalment) formula used by Polish banks for typical mortgages.
export function monthlyPayment({ price, downPaymentPercent = 20, years = 25, ratePercent = 7 }) {
  const loan = price * (1 - downPaymentPercent / 100);
  const months = years * 12;
  const monthlyRate = ratePercent / 100 / 12;
  if (months <= 0) return 0;
  if (monthlyRate === 0) return loan / months;
  return (loan * monthlyRate) / (1 - (1 + monthlyRate) ** -months);
}

export function mortgageSummary(input) {
  const loan = input.price * (1 - input.downPaymentPercent / 100);
  const payment = monthlyPayment(input);
  const totalInterest = Math.max(0, payment * input.years * 12 - loan);
  return { loan, payment, totalInterest };
}
