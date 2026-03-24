using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using HotelBookingAPI.Services;

namespace HotelBookingAPI.Controllers;

[ApiController]
[Route("api/amenity")]
public class AmenityController : ControllerBase
{
    private readonly AmenityService _service;

    public AmenityController(AmenityService service)
    {
        _service = service;
    }

    // ------------------ GET ALL ------------------
    [HttpGet]
    public IActionResult GetAll()
    {
        return Ok(_service.GetAll());
    }

    // ------------------ ADD ------------------
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public IActionResult Add(string name)
    {
        _service.Add(name);
        return Ok("Amenity added");
    }

    // ------------------ UPDATE ------------------
    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public IActionResult Update(int id, string name)
    {
        _service.Update(id, name);
        return Ok("Amenity updated");
    }

    // ------------------ DELETE ------------------
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public IActionResult Delete(int id)
    {
        _service.Delete(id);
        return Ok("Amenity deleted");
    }
}