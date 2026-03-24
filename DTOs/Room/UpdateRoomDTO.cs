namespace HotelBookingAPI.DTOs.Room;

public class UpdateRoomDTO
{
    public string Type { get; set; }
    public decimal Price { get; set; }
    public List<int> AmenityIds { get; set; }
}