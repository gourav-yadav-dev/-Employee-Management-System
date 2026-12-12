using EmployeeManagement.API.Models;

namespace EmployeeManagement.API.Interfaces;

public interface IUserRepository
{
    Task<User?> GetByUsernameOrEmailAsync(string usernameOrEmail);
    Task<bool> ExistsByUsernameOrEmailAsync(string username, string email);
    Task AddAsync(User user);
    Task UpdateAsync(User user);
}
