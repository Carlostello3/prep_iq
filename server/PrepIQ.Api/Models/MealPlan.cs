namespace PrepIQ.Api.Models;

public class MealPlan
{
    public int Id { get; set; }
    public int UserProfileId { get; set; }
    public UserProfile UserProfile { get; set; } = null!;
    public DateTime WeekStarting { get; set; }
    public List<Meal> Meals { get; set; } = new();
    public List<PrepStep> PrepSteps { get; set; } = new();
    public string ShoppingListJson { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
