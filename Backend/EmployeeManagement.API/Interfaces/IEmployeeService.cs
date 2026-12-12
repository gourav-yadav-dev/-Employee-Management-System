using EmployeeManagement.API.DTOs;
using EmployeeManagement.API.Helpers;

namespace EmployeeManagement.API.Interfaces;

public interface IEmployeeService
{
    Task<ServiceResult<List<EmployeeResponseDto>>> GetAllEmployeesAsync(string? search = null);
    Task<ServiceResult<EmployeeResponseDto>> GetEmployeeByIdAsync(int id);
    Task<ServiceResult<EmployeeResponseDto>> AddEmployeeAsync(CreateEmployeeDto dto);
    Task<ServiceResult<EmployeeResponseDto>> UpdateEmployeeAsync(int id, UpdateEmployeeDto dto);
    Task<ServiceResult<object?>> DeleteEmployeeAsync(int id);
}
