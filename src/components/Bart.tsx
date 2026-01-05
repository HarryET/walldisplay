import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect, useMemo } from "react";

interface Theme {
  bgColor: string;
  fgColor: string;
  widgetBg: string;
  mutedColor: string;
}

const API_KEY = import.meta.env.BART_API_KEY;
const WEST_OAKLAND = "WOAK";

interface Estimate {
  minutes: string;
  platform: string;
  direction: string;
  length: string;
  color: string;
  hexcolor: string;
  bikeflag: string;
  delay?: string;
  cancelflag?: string;
}

interface ETD {
  destination: string;
  abbreviation: string;
  estimate: Estimate[];
}

interface Station {
  name: string;
  abbr: string;
  etd: ETD[];
}

interface Advisory {
  station: string;
  type?: string;
  description: { "#cdata-section": string };
  sms_text: { "#cdata-section": string };
  posted?: string;
}

interface BartData {
  trains: ETD[];
  advisories: Advisory[];
  hasAdvisory: boolean;
}

const fetchBartData = async (): Promise<BartData> => {
  // Fetch both ETD and BSA data in parallel
  const [etdResponse, bsaResponse] = await Promise.all([
    fetch(
      `https://api.bart.gov/api/etd.aspx?cmd=etd&orig=${WEST_OAKLAND}&key=${API_KEY}&json=y`,
    ),
    fetch(`https://api.bart.gov/api/bsa.aspx?cmd=bsa&key=${API_KEY}&json=y`),
  ]);

  if (!etdResponse.ok || !bsaResponse.ok) {
    throw new Error("Failed to fetch BART data");
  }

  const etdData = await etdResponse.json();
  const bsaData = await bsaResponse.json();

  // Process ETD data - filter for trains going into the city
  const station = etdData.root.station[0] as Station;

  // Filter for eastbound trains (into SF)
  const trainsToCity =
    station.etd?.filter((etd) => {
      // Check if any estimates are heading East (into the city)
      return etd.estimate?.some(
        (est) => est.direction === "North" || est.direction === "South",
      );
    }) || [];

  // Process BSA data - filter out clipper upgrade messages
  const advisories = bsaData.root.bsa || [];
  const hasAdvisory = advisories.some((advisory: Advisory) => {
    const description = advisory.description["#cdata-section"];
    const smsText = advisory.sms_text?.["#cdata-section"] || "";

    // Ignore clipper upgrade messages
    const isClipperMessage =
      description.toLowerCase().includes("clipper upgrade") ||
      smsText.toLowerCase().includes("clipper upgrade");

    return (
      description &&
      description !== "No advisories issued." &&
      !isClipperMessage &&
      (advisory.type === "DELAY" || advisory.type === "EMERGENCY")
    );
  });

  return {
    trains: trainsToCity.slice(0, 4), // Get next 4 destinations
    advisories: advisories.filter((adv: Advisory) => {
      const desc = adv.description["#cdata-section"];
      const smsText = adv.sms_text?.["#cdata-section"] || "";
      const isClipperMessage =
        desc.toLowerCase().includes("clipper upgrade") ||
        smsText.toLowerCase().includes("clipper upgrade");
      return desc && desc !== "No advisories issued." && !isClipperMessage;
    }),
    hasAdvisory,
  };
};

// Type for a processed train item with unique ID
interface ProcessedTrain {
  id: string;
  destination: string;
  estimate: Estimate;
  originalMinutes: number;
  sortKey: number; // For stable sorting
}

export function Bart({ theme }: { theme: Theme }) {
  const { data, isLoading, dataUpdatedAt } = useQuery({
    queryKey: ["bart"],
    queryFn: fetchBartData,
    refetchInterval: 1000 * 60, // Refetch every 60 seconds
    refetchIntervalInBackground: true,
  });

  // Track seconds elapsed since last fetch
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  // Track previous trains for smooth transitions
  const [previousTrains, setPreviousTrains] = useState<ProcessedTrain[]>([]);

  // Process trains into a stable list with unique IDs
  const processedTrains = useMemo(() => {
    if (!data?.trains) return [];

    // Collect all trains with their estimates
    const allTrains = data.trains.flatMap(
      (train, trainIdx) =>
        train.estimate?.map((est, estIdx) => {
          const originalMinutes =
            est.minutes === "Leaving" ? 0 : parseInt(est.minutes);
          // Create a stable ID based on destination, platform, and original time
          const id = `${train.destination}-p${est.platform}-${est.minutes}-${est.length}car`;
          return {
            id,
            destination: train.destination,
            estimate: est,
            originalMinutes,
            // Use a combination of minutes and indices for stable sorting
            sortKey: originalMinutes * 1000 + trainIdx * 10 + estIdx,
          } as ProcessedTrain;
        }) || [],
    );

    // Sort by minutes and take the next 4
    return allTrains.sort((a, b) => a.sortKey - b.sortKey).slice(0, 4);
  }, [data]);

  // Update previous trains when new data arrives
  useEffect(() => {
    if (processedTrains.length > 0) {
      setPreviousTrains(processedTrains);
    }
  }, [processedTrains]);

  useEffect(() => {
    // Reset seconds when data updates
    setSecondsElapsed(0);
  }, [dataUpdatedAt]);

  useEffect(() => {
    // Increment seconds every second
    const interval = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Only show loading on initial load
  const showLoading = isLoading && !dataUpdatedAt;

  if (showLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <span className="text-sm">Loading...</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-full">
        <span className="text-sm">BART data unavailable</span>
      </div>
    );
  }

  // If there's an advisory, show alert state
  if (data.hasAdvisory) {
    return (
      <motion.div
        className="h-full bg-red-600 text-white p-3 flex flex-col"
        animate={{
          backgroundColor: ["#dc2626", "#ef4444", "#dc2626"],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <div className="text-xs font-bold mb-1">⚠ BART ALERT</div>
        <div className="flex-1 overflow-hidden">
          <div className="text-[10px] leading-tight">
            {data.advisories[0]?.sms_text["#cdata-section"] ||
              data.advisories[0]?.description["#cdata-section"]}
          </div>
        </div>
      </motion.div>
    );
  }

  // Normal state - show next trains
  return (
    <div className="flex flex-col h-full">
      <div className="mb-4">
        <h3
          className="text-sm font-semibold uppercase tracking-wider transition-colors duration-1000"
          style={{ color: theme.mutedColor }}
        >
          BART → SF
        </h3>
      </div>
      <div className="flex-1 overflow-hidden">
        {data.trains.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
            <div
              className="text-base transition-colors duration-1000"
              style={{ color: theme.mutedColor }}
            >
              No trains
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {processedTrains.map((train, idx) => {
                const { id, destination, estimate, originalMinutes } = train;

                // Line colors - subtle but present
                const lineColor =
                  estimate.hexcolor === "#ffff33"
                    ? "#fbbf24" // Yellow
                    : estimate.hexcolor === "#ff9933"
                      ? "#fb923c" // Orange
                      : estimate.hexcolor === "#0099cc"
                        ? "#06b6d4" // Blue (cyan)
                        : estimate.hexcolor === "#339933"
                          ? "#10b981" // Green
                          : estimate.hexcolor === "#ff0000"
                            ? "#ef4444" // Red
                            : "#9ca3af"; // Default gray

                // Calculate countdown times
                const minutesElapsed = Math.floor(secondsElapsed / 60);
                const minutes = originalMinutes - minutesElapsed;

                // Don't show trains that have departed
                if (minutes < 0) return null;

                // Check if this train is new (not in previous list)
                const isNew = !previousTrains.some((pt) => pt.id === id);

                return (
                  <motion.div
                    key={id}
                    initial={isNew ? { opacity: 0, y: 20 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{
                      duration: 0.3,
                      delay: isNew ? idx * 0.05 : 0,
                    }}
                    layout="position"
                    layoutId={id}
                    className="flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-1 h-8 opacity-70"
                        style={{ backgroundColor: lineColor }}
                      />
                      <div>
                        <div
                          className="text-base font-medium transition-colors duration-1000"
                          style={{ color: theme.fgColor }}
                        >
                          {destination}
                        </div>
                        <div
                          className="text-xs transition-colors duration-1000"
                          style={{ color: theme.mutedColor }}
                        >
                          {estimate.length} car • Platform {estimate.platform}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`text-2xl font-bold tabular-nums transition-colors duration-1000 ${
                          minutes <= 0
                            ? "text-red-500"
                            : minutes <= 5
                              ? "text-orange-500"
                              : ""
                        }`}
                        style={{
                          color:
                            minutes <= 0
                              ? undefined
                              : minutes <= 5
                                ? undefined
                                : theme.fgColor,
                        }}
                      >
                        {minutes <= 0 ? "NOW" : `${minutes}m`}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
