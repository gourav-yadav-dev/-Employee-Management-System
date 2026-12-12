using EmployeeManagement.API.Models;

namespace EmployeeManagement.API.Interfaces;

public interface IEmployeeRepository
{
    Task<List<Employee>> GetAllActiveAsync(string? search = null);
    Task<Employee?> GetActiveByIdAsync(int id);
    Task<bool> ActiveEmailExistsAsync(string email, int? excludeEmployeeId = null);
    Task<Employee> AddAsync(Employee employee);
    Task UpdateAsync(Employee employee);
    Task<bool> SoftDeleteAsync(int id);
}
