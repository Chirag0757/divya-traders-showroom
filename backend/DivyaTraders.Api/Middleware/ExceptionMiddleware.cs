using System.Net;
using System.Text.Json;
using DivyaTraders.Application.Common.Exceptions;
using DivyaTraders.Application.Common;

namespace DivyaTraders.Api.Middleware;

public class ExceptionMiddleware
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionMiddleware> _logger;
    private readonly IHostEnvironment _env;

    public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger, IHostEnvironment env)
    {
        _next = next;
        _logger = logger;
        _env = env;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested)
        {
            // The client disconnected or aborted the request; no response remains to send.
            return;
        }
        catch (OperationCanceledException ex)
        {
            _logger.LogWarning(ex, "Request timed out or was canceled for {Method} {Path} (TraceId: {TraceId})",
                context.Request.Method, context.Request.Path, context.TraceIdentifier);
            if (!context.Response.HasStarted)
            {
                context.Response.ContentType = "application/json";
                context.Response.StatusCode = StatusCodes.Status504GatewayTimeout;
                var response = ApiResponse<object?>.Fail("The request took too long and was canceled. Please try again.");
                await context.Response.WriteAsync(JsonSerializer.Serialize(response, JsonOptions));
            }
            return;
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        if (context.Response.HasStarted)
        {
            _logger.LogWarning(exception, "Response already started before handling exception for {Method} {Path}",
                context.Request.Method, context.Request.Path);
            return;
        }
        var (statusCode, message) = exception switch
        {
            NotFoundException => ((int)HttpStatusCode.NotFound, exception.Message),
            ConflictException => ((int)HttpStatusCode.Conflict, exception.Message),
            BusinessValidationException => ((int)HttpStatusCode.BadRequest, exception.Message),
            FluentValidation.ValidationException vex => (
                (int)HttpStatusCode.BadRequest,
                string.Join("; ", vex.Errors.Select(e => e.ErrorMessage))),
            _ => (
                (int)HttpStatusCode.InternalServerError,
                _env.IsDevelopment()
                    ? $"An unexpected error occurred: {exception.Message}"
                    : "An internal server error occurred. Please try again later.")
        };

        if (statusCode >= 500)
        {
            _logger.LogError(exception, "Unhandled exception for {Method} {Path} (TraceId: {TraceId})",
                context.Request.Method, context.Request.Path, context.TraceIdentifier);
        }
        else
        {
            _logger.LogWarning("Handled {ExceptionType} ({StatusCode}) for {Method} {Path}: {Message}",
                exception.GetType().Name, statusCode, context.Request.Method, context.Request.Path, exception.Message);
        }

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = statusCode;

        var response = ApiResponse<object?>.Fail(message);
        await context.Response.WriteAsync(JsonSerializer.Serialize(response, JsonOptions));
    }
}
