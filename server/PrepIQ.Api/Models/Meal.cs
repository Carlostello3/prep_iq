namespace PrepIQ.Api.Models;

public class Meal
{
    public int Id { get; set; }
    public int MealPlanId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Ingredients { get; set; } = string.Empty;
    public int Calories { get; set; }
    public int Protein { get; set; }
    public int Carbs { get; set; }
    public int Fat { get; set; }
    public int PrepTimeMinutes { get; set; }
    public string MealType { get; set; } = string.Empty;
    public int DayOfWeek { get; set; }
}
