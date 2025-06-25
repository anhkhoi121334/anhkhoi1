import mongoose, { Schema } from "mongoose";

const MovieSchema = new Schema({
  name: String,
  origin_name: String,
  slug: { type: String, unique: true },
  type: String,
  status: String,
  thumb_url: String,
  poster_url: String,
  year: Number,
  quality: String,
  lang: String,
  trailer_url: String,
  content: String,
  episodes: Schema.Types.Mixed,
  category: Schema.Types.Mixed,
  country: Schema.Types.Mixed,
  actor: [String],
  director: [String],
  duration: String,
  total_episodes: String,
  episode_current: String,
  created_at: Date,
  updated_at: Date,
});

export default mongoose.models.Movie || mongoose.model("Movie", MovieSchema); 