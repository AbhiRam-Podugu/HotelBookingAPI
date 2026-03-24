using Microsoft.AspNetCore.Mvc;
using HotelBookingAPI.Services;

namespace HotelBookingAPI.Controllers;

[ApiController]
[Route("api/search")]
public class SearchController : ControllerBase
{
    private readonly SearchService _service;

    public SearchController(SearchService service)
    {
        _service = service;
    }

    // Example:
    // GET: api/search?location=Hyderabad&page=1&pageSize=5
    [HttpGet]
    public IActionResult Search(
        string? location,
        decimal? minPrice,
        decimal? maxPrice,
        int page = 1,
        int pageSize = 5)
    {
        if (page <= 0 || pageSize <= 0)
            return BadRequest("Invalid pagination values");

        var result = _service.Search(location, minPrice, maxPrice);

        var paged = result
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToList();

        return Ok(paged);
    }
}