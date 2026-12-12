using EmployeeManagement.API.DTOs;

namespace EmployeeManagement.API.Helpers;

/// <summary>
/// Wraps an HTTP status code and standardized ApiResponse returned by service methods.
/// </summary>
public class ServiceResult<T>
{
    public int StatusCode { get; }
    public ApiResponse<T> Body { get; }

    private ServiceResult(int statusCode, ApiResponse<T> body)
    {
        StatusCode = statusCode;
        Body = body;
    }

    public static ServiceResult<T> Ok(T data, string message = "Request completed successfully.") =>
        new(StatusCodes.Status200OK, ApiResponse<T>.Ok(data, message));

    public static ServiceResult<T> Created(T data, string message = "Resource created successfully.") =>
        new(StatusCodes.Status201Created, ApiResponse<T>.Ok(data, message));

    public static ServiceResult<T> Fail(int statusCode, string message, IEnumerable<string>? errors = null) =>
        new(statusCode, ApiResponse<T>.Fail(message, errors));
}
