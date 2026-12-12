using EmployeeManagement.API.DTOs;
using EmployeeManagement.API.Helpers;
using EmployeeManagement.API.Interfaces;
using EmployeeManagement.API.Models;
using Microsoft.AspNetCore.Identity;

namespace EmployeeManagement.API.Services;

/// <summary>
/// Handles user authentication, password hash verification, active-status checks, and JWT issuance.
/// </summary>
public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher<User> _passwordHasher;
    private readonly JwtTokenHelper _jwtTokenHelper;

    public AuthService(
        IUserRepository userRepository,
        IPasswordHasher<User> passwordHasher,
        JwtTokenHelper jwtTokenHelper)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _jwtTokenHelper = jwtTokenHelper;
    }

    public async Task<ServiceResult<LoginResponseDto>> LoginAsync(LoginRequestDto request)
    {
        if (string.IsNullOrWhiteSpace(request.UsernameOrEmail) || string.IsNullOrWhiteSpace(request.Password))
        {
            return ServiceResult<LoginResponseDto>.Fail(
                StatusCodes.Status400BadRequest,
                "Username/Email and Password are required.");
        }

        var user = await _userRepository.GetByUsernameOrEmailAsync(request.UsernameOrEmail);
        if (user is null)
        {
            return ServiceResult<LoginResponseDto>.Fail(
                StatusCodes.Status401Unauthorized,
                "Invalid username/email or password.");
        }

        // Verify password hash before revealing account activation status
        var verificationResult = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (verificationResult == PasswordVerificationResult.Failed)
        {
            return ServiceResult<LoginResponseDto>.Fail(
                StatusCodes.Status401Unauthorized,
                "Invalid username/email or password.");
        }

        if (!user.IsActive)
        {
            return ServiceResult<LoginResponseDto>.Fail(
                StatusCodes.Status403Forbidden,
                "Your account is inactive. Please contact an administrator.");
        }

        if (verificationResult == PasswordVerificationResult.SuccessRehashNeeded)
        {
            user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);
            await _userRepository.UpdateAsync(user);
        }

        var (token, expiresAt) = _jwtTokenHelper.GenerateToken(user, request.RememberMe);

        var response = new LoginResponseDto
        {
            Token = token,
            ExpiresAt = expiresAt,
            User = new UserInfoDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                IsActive = user.IsActive
            }
        };

        return ServiceResult<LoginResponseDto>.Ok(response, "Login successful.");
    }
}
