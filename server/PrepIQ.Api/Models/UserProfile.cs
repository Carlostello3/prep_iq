namespace PrepIQ.Api.Models;

public class UserProfile
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int CalorieTarget { get; set; }
    public int ProteinTarget { get; set; }
    public int CarbTarget { get; set; }
    public int FatTarget { get; set; }
    public int MealsPerDay { get; set; }
    public string DietaryFilters { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
