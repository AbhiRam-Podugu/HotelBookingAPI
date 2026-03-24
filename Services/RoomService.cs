using HotelBookingAPI.Data;
using HotelBookingAPI.DTOs.Room;
using HotelBookingAPI.Models;
using Microsoft.EntityFrameworkCore;

public class RoomService
{
    private readonly AppDbContext _context;

    public RoomService(AppDbContext context)
    {
        _context = context;
    }

    public List<RoomResponseDTO> GetRooms(int hotelId)
    {
        return _context.Rooms
            .Where(r => r.HotelId == hotelId)
            .Select(r => new RoomResponseDTO
            {
                Id = r.Id,
                Type = r.Type,
                Price = r.Price,
                Amenities = r.RoomAmenities
                    .Select(ra => ra.Amenity.Name)
                    .ToList()
            })
            .ToList();
    }

    public void AddRoom(Room room, List<int> amenityIds)
    {
        _context.Rooms.Add(room);
        _context.SaveChanges();

        foreach (var id in amenityIds)
        {
            _context.RoomAmenities.Add(new RoomAmenity
            {
                RoomId = room.Id,
                AmenityId = id
            });
        }

        _context.SaveChanges();
    }
    public void UpdateRoom(int id, UpdateRoomDTO dto)
    {
        var room = _context.Rooms
            .Include(r => r.RoomAmenities)
            .FirstOrDefault(r => r.Id == id);

        if (room == null)
            throw new Exception("Room not found");

        room.Type = dto.Type;
        room.Price = dto.Price;

        // Remove old amenities
        _context.RoomAmenities.RemoveRange(room.RoomAmenities);

        // Add new amenities
        foreach (var aid in dto.AmenityIds)
        {
            _context.RoomAmenities.Add(new RoomAmenity
            {
                RoomId = room.Id,
                AmenityId = aid
            });
        }
        _context.SaveChanges();
    }

    public void DeleteRoom(int id)
    {
        var room = _context.Rooms
            .Include(r => r.RoomAmenities)
            .FirstOrDefault(r => r.Id == id);

        if (room == null)
            throw new Exception("Room not found");

        _context.RoomAmenities.RemoveRange(room.RoomAmenities);
        _context.Rooms.Remove(room);

        _context.SaveChanges();
    }

}