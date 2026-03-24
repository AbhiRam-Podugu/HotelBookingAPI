namespace HotelBookingAPI.DTOs.Room
{
    public class CreateRoomDTO
    {
        public int HotelId { get; set; }
        public string Type { get; set; }
        public decimal Price { get; set; }

        public List<int> AmenityIds { get; set; }
    }
}
