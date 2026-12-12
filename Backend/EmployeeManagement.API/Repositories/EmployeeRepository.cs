using EmployeeManagement.API.Data;
using EmployeeManagement.API.Interfaces;
using EmployeeManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.API.Repositories;

/// <summary>
/// Data-access repository for Employees using Entity Framework Core.
/// </summary>
public class EmployeeRepository : IEmployeeRepository
{
    private readonly AppDbContext _context;

    public EmployeeRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<Employee>> GetAllActiveAsync(string? search = null)
    {
        var query = _context.Employees
            .AsNoTracking()
            .Where(e => !e.IsDeleted);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(e =>
                e.EmployeeName.ToLower().Contains(term) ||
                e.Email.ToLower().Contains(term) ||
                e.MobileNumber.ToLower().Contains(term) ||
                e.Department.ToLower().Contains(term) ||
                e.Designation.ToLower().Contains(term));
        }

        return await query
            .OrderByDescending(e => e.Id)
            .ToListAsync();
    }

    public async Task<Employee?> GetActiveByIdAsync(int id)
    {
        return await _context.Employees
            .FirstOrDefaultAsync(e => e.Id == id && !e.IsDeleted);
    }

    public async Task<bool> ActiveEmailExistsAsync(string email, int? excludeEmployeeId = null)
    {
        var normalizedEmail = email.Trim().ToLower();
        return await _context.Employees.AnyAsync(e =>
            !e.IsDeleted &&
            e.Email.ToLower() == normalizedEmail &&
            (!excludeEmployeeId.HasValue || e.Id != excludeEmployeeId.Value));
    }

    public async Task<Employee> AddAsync(Employee employee)
    {
        await _context.Employees.AddAsync(employee);
        await _context.SaveChangesAsync();
        return employee;
    }

    public async Task UpdateAsync(Employee employee)
    {
        _context.Employees.Update(employee);
        await _context.SaveChangesAsync();
    }

    public async Task<bool> SoftDeleteAsync(int id)
    {
        // Equivalent to: UPDATE Employees SET IsDeleted = 1, ModifiedDate = GETDATE() WHERE Id = @Id AND IsDeleted = 0
        var affectedRows = await _context.Employees
            .Where(e => e.Id == id && !e.IsDeleted)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(e => e.IsDeleted, true)
                .SetProperty(e => e.ModifiedDate, DateTime.UtcNow));

        return affectedRows > 0;
    }
}
