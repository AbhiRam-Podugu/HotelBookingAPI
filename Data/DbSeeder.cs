using HotelBookingAPI.Models;
using BCrypt.Net;

namespace HotelBookingAPI.Data;

public static class DbSeeder
{
    public static void Seed(AppDbContext context)
    {
        // -------------------- USERS --------------------
        if (!context.Users.Any())
        {
            var admin = new User
            {
                Email = "admin@test.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("123456"),
                Role = "Admin"
            };

            var user = new User
            {
                Email = "user@test.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("123456"),
                Role = "User"
            };

            context.Users.AddRange(admin, user);
            context.SaveChanges();
        }

        // -------------------- AMENITIES --------------------
        if (!context.Amenities.Any())
        {
            var amenities = new List<Amenity>
            {
                new Amenity { Name = "WiFi" },
                new Amenity { Name = "AC" },
                new Amenity { Name = "TV" },
                new Amenity { Name = "Parking" }
            };

            context.Amenities.AddRange(amenities);
            context.SaveChanges();
        }

        // -------------------- HOTELS --------------------
        if (!context.Hotels.Any())
        {
            var hotels = new List<Hotel>
            {
                new Hotel { Name = "Taj Hotel", Location = "Hyderabad" },
                new Hotel { Name = "Oberoi", Location = "Delhi" }
            };

            context.Hotels.AddRange(hotels);
            context.SaveChanges();
        }

        // -------------------- ROOMS --------------------
        if (!context.Rooms.Any())
        {
            var hotel1 = context.Hotels.First();
            var hotel2 = context.Hotels.Skip(1).First();

            var rooms = new List<Room>
            {
                new Room { HotelId = hotel1.Id, Type = "Deluxe", Price = 2500 },
                new Room { HotelId = hotel1.Id, Type = "Suite", Price = 5000 },
                new Room { HotelId = hotel2.Id, Type = "Standard", Price = 2000 }
            };

            context.Rooms.AddRange(rooms);
            context.SaveChanges();
        }

        // -------------------- ROOM AMENITIES --------------------
        if (!context.RoomAmenities.Any())
        {
            var rooms = context.Rooms.ToList();
            var amenities = context.Amenities.ToList();

            var roomAmenities = new List<RoomAmenity>
            {
                new RoomAmenity { RoomId = rooms[0].Id, AmenityId = amenities[0].Id }, // WiFi
                new RoomAmenity { RoomId = rooms[0].Id, AmenityId = amenities[1].Id }, // AC

                new RoomAmenity { RoomId = rooms[1].Id, AmenityId = amenities[0].Id },
                new RoomAmenity { RoomId = rooms[1].Id, AmenityId = amenities[2].Id },

                new RoomAmenity { RoomId = rooms[2].Id, AmenityId = amenities[3].Id }
            };

            context.RoomAmenities.AddRange(roomAmenities);
            context.SaveChanges();
        }

        // -------------------- BOOKINGS --------------------
        if (!context.Bookings.Any())
        {
            var user = context.Users.First(u => u.Role == "User");
            var room = context.Rooms.First();

            var bookings = new List<Booking>
            {
                new Booking
                {
                    RoomId = room.Id,
                    UserId = user.Id,
                    CheckIn = DateTime.Today.AddDays(2),
                    CheckOut = DateTime.Today.AddDays(5)
                },
                new Booking
                {
                    RoomId = room.Id,
                    UserId = user.Id,
                    CheckIn = DateTime.Today.AddDays(6),
                    CheckOut = DateTime.Today.AddDays(8)
                }
            };

            context.Bookings.AddRange(bookings);
            context.SaveChanges();
        }
    }
}