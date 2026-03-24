using HotelBookingAPI.Models;

public class Room
{
    public int Id { get; set; }
    public int HotelId { get; set; }
    public string Type { get; set; }
    public decimal Price { get; set; }

    public Hotel Hotel { get; set; }
    public ICollection<Booking> Bookings { get; set; }

    public ICollection<RoomAmenity> RoomAmenities { get; set; }
}