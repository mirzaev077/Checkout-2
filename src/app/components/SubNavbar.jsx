"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export default function SubNavbar() {
  const [data, setData] = useState([]);

  const requestCategories = async () => { 
    try {
      const response = await axios.get("https://dummyjson.com/products/categories");
      setData(response.data);
      console.log(response.data);
    } catch (e) {
      console.error("Error fetching categories:", e);
    }
  };

  useEffect(() => {
    requestCategories();
  }, []);

  return (
    <div className="container max-w-[97%] mx-auto py-7">
      {data.length > 0 ? (
        <ul className="flex items-center justify-between">
          {data.slice(0,10).map((category, index) => (
            <li key={index}>{category.name}</li>
          ))}
        </ul>
      ) : (
        <p>Loading categories...</p>
      )}
    </div>
  );
}
