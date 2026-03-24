using HotelBookingAPI.Data;
using HotelBookingAPI.Models;
using Microsoft.EntityFrameworkCore;

public class HotelService
{
    private readonly AppDbContext _context;

    public HotelService(AppDbContext context)
    {
        _context = context;
    }

    public List<Hotel> GetAll()
    {
        return _context.Hotels.ToList();
    }

    public void AddHotel(Hotel hotel)
    {
        _context.Hotels.Add(hotel);
        _context.SaveChanges();
    }
    public void UpdateHotel(int id, Hotel updatedHotel)
    {
        var hotel = _context.Hotels.Find(id);
        if (hotel == null) throw new Exception("Hotel not found");

        hotel.Name = updatedHotel.Name;
        hotel.Location = updatedHotel.Location;

        _context.SaveChanges();
    }

    public void DeleteHotel(int id)
    {
        var hotel = _context.Hotels
            .Include(h => h.Rooms)
            .FirstOrDefault(h => h.Id == id);

        if (hotel == null)
            throw new Exception("Hotel not found");

        // Remove related rooms first (safe delete)
        _context.Rooms.RemoveRange(hotel.Rooms);

        _context.Hotels.Remove(hotel);
        _context.SaveChanges();
    }
}