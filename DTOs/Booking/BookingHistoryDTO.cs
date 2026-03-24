namespace HotelBookingAPI.DTOs.Booking
{ 
public class BookingHistoryDTO
{
    public int BookingId { get; set; }

    public string HotelName { get; set; }
    public string RoomType { get; set; }

    public DateTime CheckIn { get; set; }
    public DateTime CheckOut { get; set; }

    public decimal Price { get; set; }
}}