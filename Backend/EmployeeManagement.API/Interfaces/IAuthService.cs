using EmployeeManagement.API.DTOs;
using EmployeeManagement.API.Helpers;

namespace EmployeeManagement.API.Interfaces;

public interface IAuthService
{
    Task<ServiceResult<LoginResponseDto>> LoginAsync(LoginRequestDto request);
}
