using HotelBookingAPI.DTOs.Booking;
using HotelBookingAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

[ApiController]
[Route("api/booking")]
public class BookingController : ControllerBase
{
    private readonly BookingService _service;

    public BookingController(BookingService service)
    {
        _service = service;
    }

    [Authorize]
    [HttpPost]
    public IActionResult Book(CreateBookingDTO dto)
    {
        try
        {
            var userId = int.Parse(User.FindFirst("UserId").Value);
            _service.BookRoom(dto.RoomId, userId, dto.CheckIn, dto.CheckOut);
            return Ok("Booking Successful");
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
    [Authorize]
    [HttpGet("my-bookings")]
    public IActionResult GetMyBookings()
    {
        var userId = int.Parse(User.FindFirst("UserId").Value);

        var bookings = _service.GetUserBookings(userId);

        return Ok(bookings);
    }
    [Authorize]
    [HttpDelete("{id}")]
    public IActionResult Cancel(int id)
    {
        var userId = int.Parse(User.FindFirst("UserId").Value);

        _service.CancelBooking(id, userId);

        return Ok("Booking Cancelled");
    }
}