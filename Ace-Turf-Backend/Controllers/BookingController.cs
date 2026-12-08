using Ace_Turf_Backend.DTOs.Bookings;
using Ace_Turf_Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ace_Turf_Backend.Controllers;

[Route("api/[controller]")]
[ApiController]
public class BookingController : ControllerBase
{
    private readonly IBookingService _bookingService;

    public BookingController(IBookingService bookingService)
    {
        _bookingService = bookingService;
    }

    [AllowAnonymous]
    [HttpPost]
    public async Task<ActionResult<BookingResponse>> CreateBooking([FromBody] BookingRequest request)
    {
        try
        {
            // The current booking model has no customer/account relationship.
            var booking = await _bookingService.CreateBookingAsync(request, userId: 0);
            return CreatedAtAction(nameof(GetBookingById), new { id = booking.Id }, booking);
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [AllowAnonymous]
    [HttpGet("{id:long}")]
    public async Task<ActionResult<BookingResponse>> GetBookingById(long id)
    {
        var booking = await _bookingService.GetBookingByIdAsync(id, userId: 0);
        return booking is null ? NotFound() : Ok(booking);
    }
}
