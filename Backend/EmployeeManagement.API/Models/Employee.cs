using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.API.Models;

/// <summary>
/// Represents an employee record stored in the Employees table with soft-delete support.
/// </summary>
[Table("Employees")]
public class Employee
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int Id { get; set; }

    [Required]
    [MaxLength(150)]
    [Column(TypeName = "varchar(150)")]
    public string EmployeeName { get; set; } = string.Empty;

    [Required]
    [MaxLength(150)]
    [Column(TypeName = "varchar(150)")]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MaxLength(15)]
    [Column(TypeName = "varchar(15)")]
    public string MobileNumber { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    [Column(TypeName = "varchar(100)")]
    public string Department { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    [Column(TypeName = "varchar(100)")]
    public string Designation { get; set; } = string.Empty;

    [Required]
    [Column(TypeName = "date")]
    public DateOnly JoiningDate { get; set; }

    [MaxLength(300)]
    [Column(TypeName = "varchar(300)")]
    public string? Address { get; set; }

    [MaxLength(20)]
    [Column(TypeName = "varchar(20)")]
    public string? Gender { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal? Salary { get; set; }

    [Required]
    public bool IsDeleted { get; set; } = false;

    [Required]
    [Column(TypeName = "datetime")]
    public DateTime CreatedDate { get; set; } = DateTime.UtcNow;

    [Column(TypeName = "datetime")]
    public DateTime? ModifiedDate { get; set; }
}
