"use client";

import { Check, Plus } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import { notify } from "@/lib/feedback";
import { useFan } from "@/lib/fanzone/useFan";
import { addToPlaylist, removeFromPlaylist } from "@/lib/fanzone/mutations";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import { createClient } from "@/lib/supabase/client";
import HandlePicker from "./HandlePicker";

/**
 * Icon-only, 36×36 to match the play-icon square it sits beside on a
 * track row. Wrapped by callers in a stopPropagation span so it doesn't
 * also trigger playback selection.
 */
export default function PlaylistButton({
  trackId,
  title,
  subtitle,
}: {
  trackId: string;
  title: string;
  subtitle?: string;
}) {
  const fanState = useFan();
  const [added, setAdded] = useState(false);
  const [pending, setPending] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [trackedFanId, setTrackedFanId] = useState<string | null>(fanState.fan?.id ?? null);

  if ((fanState.fan?.id ?? null) !== trackedFanId) {
    setTrackedFanId(fanState.fan?.id ?? null);
    if (!fanState.fan) setAdded(false);
  }

  useEffect(() => {
    if (!fanState.fan) return;
    let cancelled = false;
    createClient()
      .from("playlist_items")
      .select("id")
      .eq("fan_id", fanState.fan.id)
      .eq("track_id", trackId)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setAdded(Boolean(data));
      });
    return () => {
      cancelled = true;
    };
  }, [fanState.fan, trackId]);

  const doToggle = async () => {
    setPending(true);
    try {
      if (added) {
        await removeFromPlaylist(trackId);
        setAdded(false);
        notify.success("Removed from playlist");
      } else {
        await addToPlaylist(trackId, title, subtitle);
        setAdded(true);
        notify.success("Added to playlist");
      }
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Couldn't update playlist.");
    }
    setPending(false);
  };

  return (
    <span className="relative inline-block">
      <button
        type="button"
        onClick={() => (fanState.fan ? doToggle() : setShowPicker(true))}
        disabled={pending}
        aria-pressed={added}
        aria-label={added ? `Remove ${title} from playlist` : `Add ${title} to playlist`}
        className={`grid size-9 place-items-center border border-studio-ink disabled:opacity-60 ${
          added ? "bg-palm text-studio-paper" : "bg-studio-spot text-studio-ink"
        }`}
      >
        {added ? (
          <Check size={18} weight={OV_ICON_WEIGHT} aria-hidden />
        ) : (
          <Plus size={18} weight={OV_ICON_WEIGHT} aria-hidden />
        )}
      </button>
      <Modal
        open={showPicker && !fanState.fan}
        onClose={() => setShowPicker(false)}
        title="Fan account"
      >
        <HandlePicker
          fanState={fanState}
          prompt="Sign in to build a playlist."
          onSaved={() => {
            setShowPicker(false);
            doToggle();
          }}
        />
      </Modal>
    </span>
  );
}
