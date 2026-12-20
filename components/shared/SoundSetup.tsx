"use client";
import { useEffect } from "react";
import { setupSounds } from "@/lib/sound";

// Prepares the UI sounds once for the whole site (see lib/sound.ts).
const SoundSetup = () => {
  useEffect(() => setupSounds(), []);
  return null;
};

export default SoundSetup;
