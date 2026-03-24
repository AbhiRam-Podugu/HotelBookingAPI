using HotelBookingAPI.Data;
using HotelBookingAPI.Models;

public class AmenityService
{
    private readonly AppDbContext _context;

    public AmenityService(AppDbContext context)
    {
        _context = context;
    }

    public List<Amenity> GetAll()
    {
        return _context.Amenities.ToList();
    }

    public void Add(string name)
    {
        _context.Amenities.Add(new Amenity { Name = name });
        _context.SaveChanges();
    }

    public void Update(int id, string name)
    {
        var amenity = _context.Amenities.Find(id);
        if (amenity == null) throw new Exception("Amenity not found");

        amenity.Name = name;
        _context.SaveChanges();
    }

    public void Delete(int id)
    {
        var amenity = _context.Amenities.Find(id);
        if (amenity == null) throw new Exception("Amenity not found");

        _context.Amenities.Remove(amenity);
        _context.SaveChanges();
    }
}