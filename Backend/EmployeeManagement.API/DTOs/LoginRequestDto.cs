using System.ComponentModel.DataAnnotations;

namespace EmployeeManagement.API.DTOs;

public class LoginRequestDto
{
    [Required(ErrorMessage = "Username or Email is required.")]
    [MaxLength(150, ErrorMessage = "Username or Email cannot exceed 150 characters.")]
    public string UsernameOrEmail { get; set; } = string.Empty;

    [Required(ErrorMessage = "Password is required.")]
    public string Password { get; set; } = string.Empty;

    public bool RememberMe { get; set; } = false;
}
