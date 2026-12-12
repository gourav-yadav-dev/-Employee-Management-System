namespace EmployeeManagement.API.DTOs;

public class EmployeeResponseDto
{
    public int Id { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string MobileNumber { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public string Designation { get; set; } = string.Empty;
    public DateOnly JoiningDate { get; set; }
    public string? Address { get; set; }
    public string? Gender { get; set; }
    public decimal? Salary { get; set; }
    public string Status { get; set; } = "Active";
    public DateTime CreatedDate { get; set; }
    public DateTime? ModifiedDate { get; set; }
}
