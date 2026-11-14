import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import BaseUrl from "../service/BaseUrl";

const Search = () => {
  const [searchParams] = useSearchParams();
  const categoryName = searchParams.get("category");

  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!categoryName) return;

    const fetchSearch = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("hossing_tocken");
        console.log(
          "Search URL:",
          `${BaseUrl}/serach?category=${categoryName}`,
        );
        console.log("Token:", localStorage.getItem("hossing_tocken"));
        const response = await fetch(
          `${BaseUrl}/serach?category=${encodeURIComponent(categoryName)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Room not found");
        }

        setRooms(data);
      } catch (err) {
        setRooms([]);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSearch();
  }, [categoryName]);

  return (
    <div className="p-5">
      <h2 className="text-2xl font-bold mb-5">
        Search Results: {categoryName}
      </h2>

      {loading && <p>Loading...</p>}

      {error && <p className="text-red-500">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {rooms.map((room) => (
          <div key={room.id} className="card bg-base-200 shadow-md">
            {room.cover_image && (
              <img
                src={room.cover_image}
                alt={room.title}
                className="w-full h-48 object-cover"
              />
            )}

            <div className="card-body">
              <h3 className="text-xl font-bold">{room.title}</h3>

              <p>Category: {room.category}</p>

              <p>Address: {room.address}</p>

              <p>Rent: {room.rent}</p>

              <p>Available Seats: {room.available_seats}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Search;
