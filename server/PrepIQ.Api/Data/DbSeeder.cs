using System.Text.Json;
using PrepIQ.Api.Models;

namespace PrepIQ.Api.Data;

public static class DbSeeder
{
    public static void Seed(AppDbContext db)
    {
        if (db.UserProfiles.Any())
        {
            return;
        }

        var profile = new UserProfile
        {
            Name = "Demo User",
            CalorieTarget = 2050,
            ProteinTarget = 185,
            CarbTarget = 180,
            FatTarget = 65,
            MealsPerDay = 4,
            DietaryFilters = ""
        };

        db.UserProfiles.Add(profile);
        db.SaveChanges();

        File.WriteAllText("demo_profile_id.txt", profile.Id.ToString());

        var shoppingList = new Dictionary<string, string[]>
        {
            ["Protein"] = ["2 kg chicken breast", "900 g lean ground turkey", "18 eggs", "750 g Greek yogurt"],
            ["Grains"] = ["1.2 kg jasmine rice", "700 g rolled oats", "8 whole wheat wraps"],
            ["Produce"] = ["2 bags spinach", "4 cucumbers", "3 bell peppers", "2 red onions", "2 pints berries", "2 heads broccoli"],
            ["Dairy"] = ["400 g feta", "1 gallon milk"],
            ["Pantry"] = ["Olive oil", "Garlic powder", "Paprika", "Black pepper", "Salsa", "Honey"]
        };

        var plan = new MealPlan
        {
            UserProfileId = profile.Id,
            WeekStarting = new DateTime(2026, 4, 7, 0, 0, 0, DateTimeKind.Utc),
            ShoppingListJson = JsonSerializer.Serialize(shoppingList),
            Meals = BuildDemoMeals(),
            PrepSteps = BuildPrepSteps()
        };

        db.MealPlans.Add(plan);
        db.SaveChanges();
    }

    private static List<Meal> BuildDemoMeals()
    {
        var meals = new List<Meal>();
        var dayMeals = new[]
        {
            new MealTemplate("Protein Oats Bowl", "Overnight oats with whey, berries, and chia.", ["80 g oats", "1 scoop whey", "150 g berries", "10 g chia"], 430, 37, 48, 9, 10, "breakfast"),
            new MealTemplate("Greek Chicken Bowl", "Chicken, rice, cucumber, spinach, feta, and yogurt sauce.", ["200 g chicken breast", "150 g jasmine rice", "1 cucumber", "50 g feta"], 560, 49, 45, 16, 25, "lunch"),
            new MealTemplate("Turkey Taco Skillet", "Lean turkey, peppers, rice, salsa, and avocado.", ["180 g turkey", "120 g rice", "1 bell pepper", "60 g avocado"], 540, 46, 43, 17, 20, "dinner"),
            new MealTemplate("Yogurt Crunch Cup", "Greek yogurt with honey, berries, and granola.", ["250 g Greek yogurt", "100 g berries", "25 g granola", "10 g honey"], 520, 53, 44, 17, 5, "snack")
        };

        for (var day = 1; day <= 7; day++)
        {
            foreach (var template in dayMeals)
            {
                meals.Add(new Meal
                {
                    Name = template.Name,
                    Description = template.Description,
                    Ingredients = JsonSerializer.Serialize(template.Ingredients),
                    Calories = template.Calories,
                    Protein = template.Protein,
                    Carbs = template.Carbs,
                    Fat = template.Fat,
                    PrepTimeMinutes = template.PrepTimeMinutes,
                    MealType = template.MealType,
                    DayOfWeek = day
                });
            }
        }

        return meals;
    }

    private static List<PrepStep> BuildPrepSteps() =>
    [
        new() { Order = 1, Task = "Cook the full batch of jasmine rice and portion into 14 containers.", EstimatedMinutes = 35, Category = "cook" },
        new() { Order = 2, Task = "Roast all chicken breasts with olive oil, garlic powder, paprika, and black pepper.", EstimatedMinutes = 40, Category = "cook" },
        new() { Order = 3, Task = "Brown the lean turkey with peppers and onions for the taco skillet.", EstimatedMinutes = 25, Category = "cook" },
        new() { Order = 4, Task = "Chop cucumbers, onions, broccoli, and berries for grab-and-go assembly.", EstimatedMinutes = 20, Category = "chop" },
        new() { Order = 5, Task = "Assemble overnight oats, yogurt cups, and lunch bowls.", EstimatedMinutes = 30, Category = "assemble" },
        new() { Order = 6, Task = "Label containers by day and move finished meals into cold storage.", EstimatedMinutes = 10, Category = "store" }
    ];

    private sealed record MealTemplate(
        string Name,
        string Description,
        string[] Ingredients,
        int Calories,
        int Protein,
        int Carbs,
        int Fat,
        int PrepTimeMinutes,
        string MealType);
}
