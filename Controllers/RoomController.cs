using HotelBookingAPI.Data;
using HotelBookingAPI.DTOs.Room;
using HotelBookingAPI.Models;
using HotelBookingAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Controllers;

[ApiController]
[Route("api/room")]
public class RoomController : ControllerBase
{
    private readonly RoomService _service;
    private readonly AppDbContext _context;

    public RoomController(RoomService service,AppDbContext context)
    {
        _service = service;
        _context = context;
    }

    // ---------------------------------------------------
    // ✅ GET ROOMS BY HOTEL
    // GET: api/room/{hotelId}
    // ---------------------------------------------------
    [HttpGet("{hotelId}")]
    public IActionResult GetRooms(int hotelId)
    {
        var rooms = _service.GetRooms(hotelId);

        if (!rooms.Any())
            return NotFound("No rooms found");

        return Ok(rooms);
    }

    // ---------------------------------------------------
    // ✅ ADD ROOM (ADMIN ONLY)
    // POST: api/room
    // ---------------------------------------------------
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public IActionResult Add([FromBody] CreateRoomDTO dto)
    {
        if (dto == null)
            return BadRequest("Invalid data");

        var room = new Room
        {
            HotelId = dto.HotelId,
            Type = dto.Type,
            Price = dto.Price
        };

        _service.AddRoom(room, dto.AmenityIds);

        return Ok("Room Added Successfully");
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public IActionResult Update(int id, UpdateRoomDTO dto)
    {
        _service.UpdateRoom(id, dto);
        return Ok("Room Updated Successfully");
    }
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public IActionResult Delete(int id)
    {
        _service.DeleteRoom(id);
        return Ok("Room Deleted Successfully");
    }
    [HttpGet]
    public IActionResult GetAll()
    {
        var rooms = _context.Rooms
            .Select(r => new
            {
                r.Id,
                r.Type,
                r.Price,
                r.HotelId
            })
            .ToList();

        return Ok(rooms);
    }
}