require("dotenv").config();
const mongoose = require("mongoose");
const Location = require("../models/Location");

// Helper: L(name, type, city, state, latitude, longitude, lockers)
const L = (name, type, city, state, lat, lng, lockers = 30) => ({
  name,
  type,
  address: `${name}, ${city}`,
  city,
  state,
  description: `Secure luggage storage at ${name}.`,
  location: { type: "Point", coordinates: [lng, lat] }, // [longitude, latitude]
  totalLockers: lockers,
  availableLockers: lockers,
});

const locations = [
  // ---------- RAILWAY ----------
  L("New Delhi Railway Station", "railway", "New Delhi", "Delhi", 28.6428, 77.2197, 60),
  L("Old Delhi Railway Station", "railway", "Delhi", "Delhi", 28.6616, 77.2273, 40),
  L("Hazrat Nizamuddin Railway Station", "railway", "Delhi", "Delhi", 28.588, 77.254, 30),
  L("Mumbai CSMT", "railway", "Mumbai", "Maharashtra", 18.9398, 72.8355, 60),
  L("Mumbai Central Railway Station", "railway", "Mumbai", "Maharashtra", 18.969, 72.8194, 40),
  L("Lokmanya Tilak Terminus", "railway", "Mumbai", "Maharashtra", 19.0696, 72.8962, 30),
  L("Pune Junction", "railway", "Pune", "Maharashtra", 18.5286, 73.8742, 40),
  L("Nagpur Junction", "railway", "Nagpur", "Maharashtra", 21.152, 79.088, 30),
  L("Howrah Junction Railway Station", "railway", "Howrah", "West Bengal", 22.5839, 88.3426, 60),
  L("Sealdah Railway Station", "railway", "Kolkata", "West Bengal", 22.5676, 88.3706, 40),
  L("Chennai Central", "railway", "Chennai", "Tamil Nadu", 13.0827, 80.2707, 60),
  L("Chennai Egmore", "railway", "Chennai", "Tamil Nadu", 13.0782, 80.261, 30),
  L("KSR Bengaluru City Junction", "railway", "Bengaluru", "Karnataka", 12.9784, 77.5688, 50),
  L("Secunderabad Junction", "railway", "Hyderabad", "Telangana", 17.4337, 78.5014, 50),
  L("Hyderabad Deccan (Nampally)", "railway", "Hyderabad", "Telangana", 17.3917, 78.4687, 30),
  L("Visakhapatnam Junction", "railway", "Visakhapatnam", "Andhra Pradesh", 17.722, 83.289, 30),
  L("Vijayawada Junction", "railway", "Vijayawada", "Andhra Pradesh", 16.517, 80.62, 30),
  L("Ahmedabad Junction", "railway", "Ahmedabad", "Gujarat", 23.0258, 72.601, 40),
  L("Surat Railway Station", "railway", "Surat", "Gujarat", 21.2057, 72.8409, 30),
  L("Jaipur Junction", "railway", "Jaipur", "Rajasthan", 26.9196, 75.7878, 40),
  L("Jodhpur Junction", "railway", "Jodhpur", "Rajasthan", 26.2858, 73.0207, 25),
  L("Udaipur City Railway Station", "railway", "Udaipur", "Rajasthan", 24.57, 73.69, 20),
  L("Lucknow Charbagh", "railway", "Lucknow", "Uttar Pradesh", 26.831, 80.923, 40),
  L("Varanasi Junction", "railway", "Varanasi", "Uttar Pradesh", 25.3273, 82.9876, 40),
  L("Kanpur Central", "railway", "Kanpur", "Uttar Pradesh", 26.454, 80.3507, 30),
  L("Prayagraj Junction", "railway", "Prayagraj", "Uttar Pradesh", 25.4425, 81.826, 30),
  L("Agra Cantt", "railway", "Agra", "Uttar Pradesh", 27.1581, 77.99, 30),
  L("Patna Junction", "railway", "Patna", "Bihar", 25.6055, 85.1376, 40),
  L("Gaya Junction", "railway", "Gaya", "Bihar", 24.796, 84.999, 20),
  L("Bhopal Junction", "railway", "Bhopal", "Madhya Pradesh", 23.269, 77.413, 30),
  L("Indore Junction", "railway", "Indore", "Madhya Pradesh", 22.715, 75.867, 30),
  L("Gwalior Junction", "railway", "Gwalior", "Madhya Pradesh", 26.215, 78.182, 20),
  L("Jabalpur Junction", "railway", "Jabalpur", "Madhya Pradesh", 23.165, 79.957, 20),
  L("Bhubaneswar Railway Station", "railway", "Bhubaneswar", "Odisha", 20.267, 85.843, 30),
  L("Puri Railway Station", "railway", "Puri", "Odisha", 19.797, 85.826, 25),
  L("Guwahati Railway Station", "railway", "Guwahati", "Assam", 26.181, 91.751, 30),
  L("Chandigarh Railway Station", "railway", "Chandigarh", "Chandigarh", 30.705, 76.801, 25),
  L("Amritsar Junction", "railway", "Amritsar", "Punjab", 31.634, 74.865, 30),
  L("Dehradun Railway Station", "railway", "Dehradun", "Uttarakhand", 30.315, 78.033, 20),
  L("Haridwar Junction", "railway", "Haridwar", "Uttarakhand", 29.946, 78.179, 30),
  L("Ranchi Junction", "railway", "Ranchi", "Jharkhand", 23.344, 85.334, 25),
  L("Raipur Junction", "railway", "Raipur", "Chhattisgarh", 21.253, 81.638, 25),
  L("Thiruvananthapuram Central", "railway", "Thiruvananthapuram", "Kerala", 8.4875, 76.9525, 30),
  L("Ernakulam Junction", "railway", "Kochi", "Kerala", 9.969, 76.291, 30),
  L("Kozhikode Railway Station", "railway", "Kozhikode", "Kerala", 11.248, 75.784, 20),
  L("Madgaon Junction", "railway", "Margao", "Goa", 15.274, 73.957, 20),
  L("Jammu Tawi", "railway", "Jammu", "Jammu and Kashmir", 32.711, 74.876, 25),

  // ---------- AIRPORTS ----------
  L("Indira Gandhi International Airport", "airport", "New Delhi", "Delhi", 28.5562, 77.1, 100),
  L("Chhatrapati Shivaji Maharaj International Airport", "airport", "Mumbai", "Maharashtra", 19.0896, 72.8656, 100),
  L("Kempegowda International Airport", "airport", "Bengaluru", "Karnataka", 13.1986, 77.7066, 80),
  L("Chennai International Airport", "airport", "Chennai", "Tamil Nadu", 12.9941, 80.1709, 70),
  L("Rajiv Gandhi International Airport", "airport", "Hyderabad", "Telangana", 17.2403, 78.4294, 80),
  L("Netaji Subhas Chandra Bose Airport", "airport", "Kolkata", "West Bengal", 22.6547, 88.4467, 60),
  L("Pune Airport", "airport", "Pune", "Maharashtra", 18.5821, 73.9197, 40),
  L("Nagpur Airport", "airport", "Nagpur", "Maharashtra", 21.0922, 79.0472, 25),
  L("Sardar Vallabhbhai Patel Airport", "airport", "Ahmedabad", "Gujarat", 23.0772, 72.6347, 50),
  L("Jaipur International Airport", "airport", "Jaipur", "Rajasthan", 26.8242, 75.8122, 40),
  L("Udaipur Airport", "airport", "Udaipur", "Rajasthan", 24.6177, 73.8961, 20),
  L("Goa International Airport (Dabolim)", "airport", "Vasco da Gama", "Goa", 15.3808, 73.8314, 40),
  L("Manohar International Airport (Mopa)", "airport", "Pernem", "Goa", 15.713, 73.864, 30),
  L("Cochin International Airport", "airport", "Kochi", "Kerala", 10.152, 76.4019, 50),
  L("Trivandrum International Airport", "airport", "Thiruvananthapuram", "Kerala", 8.4821, 76.9201, 30),
  L("Coimbatore International Airport", "airport", "Coimbatore", "Tamil Nadu", 11.03, 77.0434, 25),
  L("Mangaluru International Airport", "airport", "Mangaluru", "Karnataka", 12.9613, 74.8901, 20),
  L("Visakhapatnam Airport", "airport", "Visakhapatnam", "Andhra Pradesh", 17.7212, 83.2245, 25),
  L("Lucknow Airport", "airport", "Lucknow", "Uttar Pradesh", 26.7606, 80.8893, 30),
  L("Lal Bahadur Shastri Airport", "airport", "Varanasi", "Uttar Pradesh", 25.4524, 82.8593, 25),
  L("Jay Prakash Narayan Airport", "airport", "Patna", "Bihar", 25.5913, 85.088, 25),
  L("Raja Bhoj Airport", "airport", "Bhopal", "Madhya Pradesh", 23.2875, 77.3374, 20),
  L("Devi Ahilya Bai Holkar Airport", "airport", "Indore", "Madhya Pradesh", 22.7218, 75.8011, 25),
  L("Biju Patnaik Airport", "airport", "Bhubaneswar", "Odisha", 20.2444, 85.8178, 25),
  L("Lokpriya Gopinath Bordoloi Airport", "airport", "Guwahati", "Assam", 26.1061, 91.5859, 30),
  L("Bagdogra Airport", "airport", "Siliguri", "West Bengal", 26.6812, 88.3286, 20),
  L("Birsa Munda Airport", "airport", "Ranchi", "Jharkhand", 23.3143, 85.3217, 20),
  L("Chandigarh International Airport", "airport", "Chandigarh", "Chandigarh", 30.6735, 76.7885, 30),
  L("Sri Guru Ram Dass Jee Airport", "airport", "Amritsar", "Punjab", 31.7096, 74.7973, 25),
  L("Jolly Grant Airport", "airport", "Dehradun", "Uttarakhand", 30.1897, 78.1803, 20),
  L("Srinagar Airport", "airport", "Srinagar", "Jammu and Kashmir", 33.9871, 74.7742, 25),
  L("Kushok Bakula Rimpochee Airport", "airport", "Leh", "Ladakh", 34.1359, 77.5465, 15),
  L("Veer Savarkar Airport", "airport", "Port Blair", "Andaman and Nicobar Islands", 11.6412, 92.7297, 15),

  // ---------- TOURIST ----------
  L("Victoria Memorial", "tourist", "Kolkata", "West Bengal", 22.5448, 88.3426, 20),
  L("Howrah Bridge", "tourist", "Kolkata", "West Bengal", 22.5851, 88.3468, 15),
  L("Taj Mahal", "tourist", "Agra", "Uttar Pradesh", 27.1751, 78.0421, 50),
  L("India Gate", "tourist", "New Delhi", "Delhi", 28.6129, 77.2295, 40),
  L("Red Fort", "tourist", "Delhi", "Delhi", 28.6562, 77.241, 40),
  L("Qutub Minar", "tourist", "Delhi", "Delhi", 28.5245, 77.1855, 30),
  L("Lotus Temple", "tourist", "New Delhi", "Delhi", 28.5535, 77.2588, 20),
  L("Gateway of India", "tourist", "Mumbai", "Maharashtra", 18.922, 72.8347, 40),
  L("Hawa Mahal", "tourist", "Jaipur", "Rajasthan", 26.9239, 75.8267, 30),
  L("Amber Fort", "tourist", "Jaipur", "Rajasthan", 26.9855, 75.8513, 30),
  L("City Palace Udaipur", "tourist", "Udaipur", "Rajasthan", 24.5764, 73.6835, 25),
  L("Mehrangarh Fort", "tourist", "Jodhpur", "Rajasthan", 26.2977, 73.0184, 25),
  L("Jaisalmer Fort", "tourist", "Jaisalmer", "Rajasthan", 26.9124, 70.9126, 20),
  L("Golden Temple", "tourist", "Amritsar", "Punjab", 31.62, 74.8765, 50),
  L("Dashashwamedh Ghat", "tourist", "Varanasi", "Uttar Pradesh", 25.307, 83.0104, 30),
  L("Charminar", "tourist", "Hyderabad", "Telangana", 17.3616, 78.4747, 30),
  L("Mysore Palace", "tourist", "Mysuru", "Karnataka", 12.3052, 76.6552, 30),
  L("Hampi Virupaksha Temple", "tourist", "Hampi", "Karnataka", 15.335, 76.46, 15),
  L("Meenakshi Amman Temple", "tourist", "Madurai", "Tamil Nadu", 9.9195, 78.1193, 30),
  L("Marina Beach", "tourist", "Chennai", "Tamil Nadu", 13.05, 80.2824, 20),
  L("Shore Temple Mahabalipuram", "tourist", "Mahabalipuram", "Tamil Nadu", 12.6171, 80.1925, 15),
  L("Kanyakumari Vivekananda Rock", "tourist", "Kanyakumari", "Tamil Nadu", 8.0883, 77.5385, 15),
  L("Promenade Beach Pondicherry", "tourist", "Puducherry", "Puducherry", 11.934, 79.835, 15),
  L("Baga Beach", "tourist", "Baga", "Goa", 15.5557, 73.7517, 25),
  L("Munnar Tea Gardens", "tourist", "Munnar", "Kerala", 10.0889, 77.0595, 15),
  L("Alleppey Backwaters", "tourist", "Alappuzha", "Kerala", 9.4981, 76.3388, 15),
  L("Konark Sun Temple", "tourist", "Konark", "Odisha", 19.8876, 86.0945, 20),
  L("Jagannath Temple", "tourist", "Puri", "Odisha", 19.8048, 85.818, 40),
  L("Khajuraho Temples", "tourist", "Khajuraho", "Madhya Pradesh", 24.8518, 79.9199, 15),
  L("Sanchi Stupa", "tourist", "Sanchi", "Madhya Pradesh", 23.4793, 77.7396, 15),
  L("Statue of Unity", "tourist", "Kevadia", "Gujarat", 21.838, 73.7191, 40),
  L("Laxman Jhula", "tourist", "Rishikesh", "Uttarakhand", 30.1269, 78.329, 20),
  L("Har Ki Pauri", "tourist", "Haridwar", "Uttarakhand", 29.9544, 78.1696, 30),
  L("The Mall Road Darjeeling", "tourist", "Darjeeling", "West Bengal", 27.041, 88.2663, 15),
  L("The Ridge Shimla", "tourist", "Shimla", "Himachal Pradesh", 31.1048, 77.1734, 20),
  L("Mall Road Manali", "tourist", "Manali", "Himachal Pradesh", 32.2432, 77.1892, 20),
  L("Dal Lake", "tourist", "Srinagar", "Jammu and Kashmir", 34.1, 74.8, 20),
];

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Upsert by name: no duplicates, existing data is not wiped
    const ops = locations.map((loc) => ({
      updateOne: { filter: { name: loc.name }, update: { $set: loc }, upsert: true },
    }));
    const res = await Location.bulkWrite(ops);

    console.log(`Done. Added: ${res.upsertedCount}, Updated: ${res.modifiedCount}`);
    console.log(`Total in DB: ${await Location.countDocuments()}`);
  } catch (err) {
    console.error("Seed failed:", err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

run();
