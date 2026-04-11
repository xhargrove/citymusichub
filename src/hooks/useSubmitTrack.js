import { useState } from "react";
import { supabase } from "../lib/supabase";

export function useSubmitTrack() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  async function submitTrack({ title, genre, audioFile, profile }) {
    setUploading(true);
    setError(null);
    setProgress(10);

    try {
      let audio_url = null;
      const maxBytes = 50 * 1024 * 1024;

      if (audioFile) {
        if (audioFile.size > maxBytes) {
          throw new Error("Audio file must be 50MB or smaller.");
        }
        const ext = (audioFile.name.split(".").pop() || "mp3").replace(/[^a-z0-9]/gi, "");
        const fileName = `${Date.now()}.${ext}`;
        const filePath = `${profile.city_id}/${profile.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage.from("audio").upload(filePath, audioFile, {
          cacheControl: "3600",
          upsert: false,
        });

        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from("audio").getPublicUrl(filePath);

        audio_url = publicUrl;
        setProgress(60);
      } else {
        setProgress(40);
      }

      const { data, error: insertError } = await supabase
        .from("tracks")
        .insert({
          city_id: profile.city_id,
          artist_id: profile.id,
          artist_name: profile.artist_name,
          title: title.trim(),
          genre: genre?.trim() || "Unsigned",
          audio_url,
          is_new: true,
          plays: 0,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      setProgress(100);
      setUploading(false);
      return { data, error: null };
    } catch (err) {
      const message = err?.message ?? String(err);
      setError(message);
      setUploading(false);
      return { data: null, error: message };
    }
  }

  return { submitTrack, uploading, progress, error };
}
