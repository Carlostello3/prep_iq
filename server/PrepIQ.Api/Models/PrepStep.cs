namespace PrepIQ.Api.Models;

public class PrepStep
{
    public int Id { get; set; }
    public int MealPlanId { get; set; }
    public int Order { get; set; }
    public string Task { get; set; } = string.Empty;
    public int EstimatedMinutes { get; set; }
    public string Category { get; set; } = string.Empty;
}
