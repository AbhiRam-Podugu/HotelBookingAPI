
    namespace HotelBookingAPI.DTOs.Room;

    public class RoomResponseDTO
    {
        public int Id { get; set; }
        public string Type { get; set; }
        public decimal Price { get; set; }

        public List<string> Amenities { get; set; }
    }
