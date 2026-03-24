using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using HotelBookingAPI.Services;
using HotelBookingAPI.Models;

namespace HotelBookingAPI.Controllers;

[ApiController]
[Route("api/hotel")]
public class HotelController : ControllerBase
{
    private readonly HotelService _service;

    public HotelController(HotelService service)
    {
        _service = service;
    }

    // GET: api/hotel
    [HttpGet]
    public IActionResult GetAll()
    {
        var hotels = _service.GetAll();
        return Ok(hotels);
    }

    // POST: api/hotel (Admin only)
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public IActionResult Add(Hotel hotel)
    {
        _service.AddHotel(hotel);
        return Ok("Hotel Added");
    }
    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public IActionResult Update(int id, Hotel hotel)
    {
        _service.UpdateHotel(id, hotel);
        return Ok("Hotel Updated Successfully");
    }
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public IActionResult Delete(int id)
    {
        _service.DeleteHotel(id);
        return Ok("Hotel Deleted Successfully");
    }
}