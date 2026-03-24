namespace HotelBookingAPI.DTOs.Search;

public class SearchRoomDTO
{
    public int RoomId { get; set; }
    public string HotelName { get; set; }
    public string Location { get; set; }

    public string RoomType { get; set; }
    public decimal Price { get; set; }

    public List<string> Amenities { get; set; }
}