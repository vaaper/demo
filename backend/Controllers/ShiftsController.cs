using demo.Application.Shifts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace demo.Controllers;

[ApiController]
[Route("api/shifts")]
public sealed class ShiftsController : ControllerBase
{
    private readonly ShiftService _shifts;

    public ShiftsController(ShiftService shifts)
    {
        _shifts = shifts;
    }

    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ShiftDto>>> List(CancellationToken cancellationToken)
    {
        return Ok(await _shifts.ListAsync(cancellationToken));
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ShiftDto>> Get(Guid id, CancellationToken cancellationToken)
    {
        var shift = await _shifts.GetAsync(id, cancellationToken);
        return shift is null ? NotFound() : Ok(shift);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<ShiftDto>> Create(
        CreateShiftRequest request,
        CancellationToken cancellationToken)
    {
        var shift = await _shifts.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(Get), new { id = shift.Id }, shift);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost("{id:guid}/absence")]
    public async Task<ActionResult<ShiftDto>> ReportAbsence(
        Guid id,
        ReportAbsenceRequest request,
        CancellationToken cancellationToken)
    {
        return Ok(await _shifts.ReportAbsenceAsync(id, request.Reason, cancellationToken));
    }

    [Authorize(Roles = "Admin")]
    [HttpPost("{id:guid}/replacement")]
    public async Task<ActionResult<ShiftDto>> AppointReplacement(
        Guid id,
        AppointReplacementRequest request,
        CancellationToken cancellationToken)
    {
        return Ok(await _shifts.AppointReplacementAsync(id, request.EmployeeId, cancellationToken));
    }

    [Authorize(Roles = "Admin")]
    [HttpPost("{id:guid}/manager-action")]
    public async Task<ActionResult<ShiftDto>> RequireManagerAction(
        Guid id,
        CancellationToken cancellationToken)
    {
        return Ok(await _shifts.RequireManagerActionAsync(id, cancellationToken));
    }
}
