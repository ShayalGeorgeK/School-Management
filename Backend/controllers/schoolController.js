import pool from "../config/db.js";
import { getDistance } from "../utils/distance.js";

export const addSchool = async (req, res) => {
  try {
    const { name, address, latitude, longitude } = req.body;

    if (!name || !address || latitude == null || longitude == null) {
      return res.status(400).json({ message: "All fields required" });
    }

    const query =
      "INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)";

    const [result] = await pool.execute(query, [
      name,
      address,
      latitude,
      longitude,
    ]);

    res.status(201).json({
      message: "School added",
      id: result.insertId,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const listSchools = async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({ message: "Location required" });
    }


    const [schools] = await pool.execute("SELECT * FROM schools");

    const sorted = schools
   .map((s) => {
    const distance = getDistance(
      latitude,
      longitude,
      s.latitude,
      s.longitude
    );

    return {
      id: s.id,
      name: s.name,
      address: s.address,
      latitude: Number(s.latitude.toFixed(4)),
      longitude: Number(s.longitude.toFixed(4)),
      distance: Number(distance.toFixed(2)),
    };
  })
  .sort((a, b) => a.distance - b.distance);

    res.json(sorted);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};