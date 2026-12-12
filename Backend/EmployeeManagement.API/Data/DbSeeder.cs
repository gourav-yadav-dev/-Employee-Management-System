using EmployeeManagement.API.Interfaces;
using EmployeeManagement.API.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.API.Data;

/// <summary>
/// Seeds initial development users configured via secure configuration (User Secrets / environment variables).
/// </summary>
public static class DbSeeder
{
    private sealed class SeedUserConfig
    {
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public bool IsActive { get; set; } = true;
    }

    public static async Task SeedAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var userRepository = scope.ServiceProvider.GetRequiredService<IUserRepository>();
        var passwordHasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher<User>>();
        var configuration = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        var environment = scope.ServiceProvider.GetRequiredService<IWebHostEnvironment>();
        var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("DbSeeder");

        await context.Database.MigrateAsync();

        if (!environment.IsDevelopment())
        {
            return;
        }

        var seedUsers = configuration.GetSection("SeedUsers").Get<List<SeedUserConfig>>() ?? [];
        if (seedUsers.Count == 0)
        {
            logger.LogInformation("No SeedUsers configured in Development configuration. Skipping user seeding.");
            return;
        }

        foreach (var seed in seedUsers)
        {
            if (string.IsNullOrWhiteSpace(seed.Username) ||
                string.IsNullOrWhiteSpace(seed.Email) ||
                string.IsNullOrWhiteSpace(seed.Password))
            {
                logger.LogWarning("Skipped incomplete SeedUsers entry.");
                continue;
            }

            if (await userRepository.ExistsByUsernameOrEmailAsync(seed.Username, seed.Email))
            {
                continue;
            }

            var user = new User
            {
                Username = seed.Username.Trim(),
                Email = seed.Email.Trim(),
                IsActive = seed.IsActive,
                CreatedDate = DateTime.UtcNow
            };
            user.PasswordHash = passwordHasher.HashPassword(user, seed.Password);

            await userRepository.AddAsync(user);
            logger.LogInformation("Seeded development user '{Username}'.", user.Username);
        }
    }
}
