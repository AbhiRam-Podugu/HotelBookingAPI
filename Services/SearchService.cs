using HotelBookingAPI.Data;
using HotelBookingAPI.DTOs.Search;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Services
{
    public class SearchService
    {
        private readonly AppDbContext _context;

        public SearchService(AppDbContext context)
        {
            _context = context;
        }



public List<SearchRoomDTO> Search(string location, decimal? minPrice, decimal? maxPrice)
    {
        var query = _context.Rooms
            .Include(r => r.Hotel)
            .Include(r => r.RoomAmenities)
                .ThenInclude(ra => ra.Amenity)
            .AsQueryable();

        if (!string.IsNullOrEmpty(location))
            query = query.Where(r => r.Hotel.Location.Contains(location));

        if (minPrice.HasValue)
            query = query.Where(r => r.Price >= minPrice);

        if (maxPrice.HasValue)
            query = query.Where(r => r.Price <= maxPrice);

        return query.Select(r => new SearchRoomDTO
        {
            RoomId = r.Id,
            HotelName = r.Hotel.Name,
            Location = r.Hotel.Location,
            RoomType = r.Type,
            Price = r.Price,
            Amenities = r.RoomAmenities
                .Select(a => a.Amenity.Name)
                .ToList()
        }).ToList();
    }
}
}