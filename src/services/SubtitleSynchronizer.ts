import type { SubtitleCue, SubtitleTrack } from "../types/subtitles";

export function getActiveCues(track: SubtitleTrack, currentTime: number): SubtitleCue[] {
    return track.cues.filter(cue => cue.startTime <= currentTime && currentTime < cue.endTime);
}
