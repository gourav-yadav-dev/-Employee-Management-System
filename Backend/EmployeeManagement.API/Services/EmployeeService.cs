using EmployeeManagement.API.DTOs;
using EmployeeManagement.API.Helpers;
using EmployeeManagement.API.Interfaces;
using EmployeeManagement.API.Models;

namespace EmployeeManagement.API.Services;

/// <summary>
/// Business logic layer for employee management CRUD and soft-delete operations.
/// </summary>
public class EmployeeService : IEmployeeService
{
    private readonly IEmployeeRepository _employeeRepository;

    public EmployeeService(IEmployeeRepository employeeRepository)
    {
        _employeeRepository = employeeRepository;
    }

    public async Task<ServiceResult<List<EmployeeResponseDto>>> GetAllEmployeesAsync(string? search = null)
    {
        var employees = await _employeeRepository.GetAllActiveAsync(search);
        var result = employees.Select(MapToDto).ToList();
        return ServiceResult<List<EmployeeResponseDto>>.Ok(result, "Active employees retrieved successfully.");
    }

    public async Task<ServiceResult<EmployeeResponseDto>> GetEmployeeByIdAsync(int id)
    {
        if (id <= 0)
        {
            return ServiceResult<EmployeeResponseDto>.Fail(
                StatusCodes.Status400BadRequest,
                "Invalid employee ID.");
        }

        var employee = await _employeeRepository.GetActiveByIdAsync(id);
        if (employee is null)
        {
            return ServiceResult<EmployeeResponseDto>.Fail(
                StatusCodes.Status404NotFound,
                $"Employee with ID {id} was not found.");
        }

        return ServiceResult<EmployeeResponseDto>.Ok(MapToDto(employee), "Employee retrieved successfully.");
    }

    public async Task<ServiceResult<EmployeeResponseDto>> AddEmployeeAsync(CreateEmployeeDto dto)
    {
        var normalizedEmail = dto.Email.Trim();
        if (await _employeeRepository.ActiveEmailExistsAsync(normalizedEmail))
        {
            return ServiceResult<EmployeeResponseDto>.Fail(
                StatusCodes.Status409Conflict,
                "An active employee with this email address already exists.");
        }

        if (dto.Salary.HasValue && dto.Salary.Value <= 0)
        {
            return ServiceResult<EmployeeResponseDto>.Fail(
                StatusCodes.Status400BadRequest,
                "Salary must be a positive value.");
        }

        var employee = new Employee
        {
            EmployeeName = dto.EmployeeName.Trim(),
            Email = normalizedEmail,
            MobileNumber = dto.MobileNumber.Trim(),
            Department = dto.Department.Trim(),
            Designation = dto.Designation.Trim(),
            JoiningDate = dto.JoiningDate!.Value,
            Address = string.IsNullOrWhiteSpace(dto.Address) ? null : dto.Address.Trim(),
            Gender = string.IsNullOrWhiteSpace(dto.Gender) ? null : dto.Gender.Trim(),
            Salary = dto.Salary,
            IsDeleted = false,
            CreatedDate = DateTime.UtcNow,
            ModifiedDate = null
        };

        var created = await _employeeRepository.AddAsync(employee);
        return ServiceResult<EmployeeResponseDto>.Created(MapToDto(created), "Employee added successfully.");
    }

    public async Task<ServiceResult<EmployeeResponseDto>> UpdateEmployeeAsync(int id, UpdateEmployeeDto dto)
    {
        if (id <= 0)
        {
            return ServiceResult<EmployeeResponseDto>.Fail(
                StatusCodes.Status400BadRequest,
                "Invalid employee ID.");
        }

        var existing = await _employeeRepository.GetActiveByIdAsync(id);
        if (existing is null)
        {
            return ServiceResult<EmployeeResponseDto>.Fail(
                StatusCodes.Status404NotFound,
                $"Employee with ID {id} was not found or has been deleted.");
        }

        var normalizedEmail = dto.Email.Trim();
        if (await _employeeRepository.ActiveEmailExistsAsync(normalizedEmail, excludeEmployeeId: id))
        {
            return ServiceResult<EmployeeResponseDto>.Fail(
                StatusCodes.Status409Conflict,
                "Another active employee with this email address already exists.");
        }

        if (dto.Salary.HasValue && dto.Salary.Value <= 0)
        {
            return ServiceResult<EmployeeResponseDto>.Fail(
                StatusCodes.Status400BadRequest,
                "Salary must be a positive value.");
        }

        existing.EmployeeName = dto.EmployeeName.Trim();
        existing.Email = normalizedEmail;
        existing.MobileNumber = dto.MobileNumber.Trim();
        existing.Department = dto.Department.Trim();
        existing.Designation = dto.Designation.Trim();
        existing.JoiningDate = dto.JoiningDate!.Value;
        existing.Address = string.IsNullOrWhiteSpace(dto.Address) ? null : dto.Address.Trim();
        existing.Gender = string.IsNullOrWhiteSpace(dto.Gender) ? null : dto.Gender.Trim();
        existing.Salary = dto.Salary;
        existing.ModifiedDate = DateTime.UtcNow;

        await _employeeRepository.UpdateAsync(existing);
        return ServiceResult<EmployeeResponseDto>.Ok(MapToDto(existing), "Employee updated successfully.");
    }

    public async Task<ServiceResult<object?>> DeleteEmployeeAsync(int id)
    {
        if (id <= 0)
        {
            return ServiceResult<object?>.Fail(
                StatusCodes.Status400BadRequest,
                "Invalid employee ID.");
        }

        var deleted = await _employeeRepository.SoftDeleteAsync(id);
        if (!deleted)
        {
            return ServiceResult<object?>.Fail(
                StatusCodes.Status404NotFound,
                $"Employee with ID {id} was not found or has already been deleted.");
        }

        return ServiceResult<object?>.Ok(null, "Employee deleted successfully.");
    }

    private static EmployeeResponseDto MapToDto(Employee employee)
    {
        return new EmployeeResponseDto
        {
            Id = employee.Id,
            EmployeeName = employee.EmployeeName,
            Email = employee.Email,
            MobileNumber = employee.MobileNumber,
            Department = employee.Department,
            Designation = employee.Designation,
            JoiningDate = employee.JoiningDate,
            Address = employee.Address,
            Gender = employee.Gender,
            Salary = employee.Salary,
            Status = employee.IsDeleted ? "Deleted" : "Active",
            CreatedDate = employee.CreatedDate,
            ModifiedDate = employee.ModifiedDate
        };
    }
}
