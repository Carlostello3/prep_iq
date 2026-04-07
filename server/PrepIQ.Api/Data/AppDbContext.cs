using Microsoft.EntityFrameworkCore;
using PrepIQ.Api.Models;

namespace PrepIQ.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<UserProfile> UserProfiles => Set<UserProfile>();
    public DbSet<MealPlan> MealPlans => Set<MealPlan>();
    public DbSet<Meal> Meals => Set<Meal>();
    public DbSet<PrepStep> PrepSteps => Set<PrepStep>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<MealPlan>()
            .HasOne(plan => plan.UserProfile)
            .WithMany()
            .HasForeignKey(plan => plan.UserProfileId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Meal>()
            .HasOne<MealPlan>()
            .WithMany(plan => plan.Meals)
            .HasForeignKey(meal => meal.MealPlanId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<PrepStep>()
            .HasOne<MealPlan>()
            .WithMany(plan => plan.PrepSteps)
            .HasForeignKey(step => step.MealPlanId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
