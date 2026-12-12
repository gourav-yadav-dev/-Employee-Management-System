using System.ComponentModel.DataAnnotations;

namespace EmployeeManagement.API.DTOs;

public class UpdateEmployeeDto
{
    [Required(ErrorMessage = "Employee name is required.")]
    [StringLength(150, MinimumLength = 2, ErrorMessage = "Employee name must be between 2 and 150 characters.")]
    public string EmployeeName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Email is required.")]
    [EmailAddress(ErrorMessage = "Please enter a valid email address.")]
    [StringLength(150, ErrorMessage = "Email cannot exceed 150 characters.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Mobile number is required.")]
    [RegularExpression(@"^(?=(?:.*\d){7,15})\+?[\d\s\-]{7,15}$", ErrorMessage = "Please enter a valid mobile number (7 to 15 digits).")]
    [StringLength(15, ErrorMessage = "Mobile number cannot exceed 15 characters.")]
    public string MobileNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "Department is required.")]
    [StringLength(100, ErrorMessage = "Department cannot exceed 100 characters.")]
    public string Department { get; set; } = string.Empty;

    [Required(ErrorMessage = "Designation is required.")]
    [StringLength(100, ErrorMessage = "Designation cannot exceed 100 characters.")]
    public string Designation { get; set; } = string.Empty;

    [Required(ErrorMessage = "Joining date is required.")]
    public DateOnly? JoiningDate { get; set; }

    [StringLength(300, ErrorMessage = "Address cannot exceed 300 characters.")]
    public string? Address { get; set; }

    [StringLength(20, ErrorMessage = "Gender cannot exceed 20 characters.")]
    public string? Gender { get; set; }

    [Range(0.01, 999999999.99, ErrorMessage = "Salary must be a positive value.")]
    public decimal? Salary { get; set; }
}
