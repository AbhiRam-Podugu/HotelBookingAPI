using HotelBookingAPI.Data;
using HotelBookingAPI.DTOs.Booking;
using HotelBookingAPI.Models;
using Microsoft.EntityFrameworkCore;
namespace HotelBookingAPI.Services
{
    public class BookingService
    {
        private readonly AppDbContext _context;

        public BookingService(AppDbContext context)
        {
            _context = context;
        }
        public List<BookingHistoryDTO> GetUserBookings(int userId)
        {
            return _context.Bookings
                .Include(b => b.Room)
                    .ThenInclude(r => r.Hotel)
                .Where(b => b.UserId == userId)
                .Select(b => new BookingHistoryDTO
                {
                    BookingId = b.Id,
                    HotelName = b.Room.Hotel.Name,
                    RoomType = b.Room.Type,
                    CheckIn = b.CheckIn,
                    CheckOut = b.CheckOut,
                    Price = b.Room.Price
                })
                .OrderByDescending(b => b.CheckIn)
                .ToList();
        }

        public void BookRoom(int roomId, int userId, DateTime checkIn, DateTime checkOut)
        {
            bool isOverlap = _context.Bookings.Any(b =>
                b.RoomId == roomId &&
                checkIn < b.CheckOut &&
                checkOut > b.CheckIn
            );

            if (isOverlap)
                throw new Exception("Room already booked for selected dates");

            var booking = new Booking
            {
                RoomId = roomId,
                UserId = userId,
                CheckIn = checkIn,
                CheckOut = checkOut
            };

            _context.Bookings.Add(booking);
            _context.SaveChanges();
        }
        public void CancelBooking(int bookingId, int userId)
        {
            var booking = _context.Bookings
                .FirstOrDefault(b => b.Id == bookingId && b.UserId == userId);

            if (booking == null)
                throw new Exception("Booking not found");

            _context.Bookings.Remove(booking);
            _context.SaveChanges();
        }
    }
}