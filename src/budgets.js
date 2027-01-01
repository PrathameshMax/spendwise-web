// Spent against each budget for one month, most used first.
// budget-service keeps its own running "currentSpend", but Kafka events feed it, and Kafka is
// off on AWS for now. transaction-service's monthly insights come from its own database, so the
// spent figure comes from there, matched to the budget by category name.
export function budgetProgress(budgets, categories) {
  return budgets
    .map((budget) => {
      const spent = categories.find((c) => c.category === budget.category)?.amount ?? 0;
      return {
        category: budget.category,
        limit: budget.cappedAmount,
        spent,
        percent: Math.round((spent * 100) / budget.cappedAmount),
        over: spent > budget.cappedAmount,
      };
    })
    .sort((a, b) => b.percent - a.percent);
}
