import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Weather } from "./components/Weather";
import { Bart } from "./components/Bart";

function App() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const hours = time.getHours().toString().padStart(2, "0");
  const minutes = time.getMinutes().toString().padStart(2, "0");

  // Calculate theme based on time of day
  const theme = useMemo(() => {
    const hour = time.getHours();
    const minute = time.getMinutes();
    const currentMinutes = hour * 60 + minute;

    // Define transition points (in minutes from midnight)
    const dawn = 6 * 60;      // 6:00 AM
    const sunrise = 7 * 60;    // 7:00 AM
    const noon = 12 * 60;      // 12:00 PM
    const sunset = 18 * 60;    // 6:00 PM
    const dusk = 19 * 60;      // 7:00 PM
    const night = 20 * 60;     // 8:00 PM

    // Helper function for smooth transitions
    const interpolate = (start: number, end: number, progress: number) => {
      return Math.round(start + (end - start) * progress);
    };

    let bgColor, fgColor, widgetBg, mutedColor;

    if (currentMinutes < dawn) {
      // Night (midnight to dawn)
      bgColor = "rgb(10, 10, 10)";     // neutral-950
      fgColor = "rgb(229, 229, 229)";  // neutral-200
      widgetBg = "rgb(23, 23, 23)";    // neutral-900
      mutedColor = "rgb(163, 163, 163)"; // neutral-400
    } else if (currentMinutes < sunrise) {
      // Dawn transition
      const progress = (currentMinutes - dawn) / (sunrise - dawn);
      bgColor = `rgb(${interpolate(10, 250, progress)}, ${interpolate(10, 250, progress)}, ${interpolate(10, 250, progress)})`;
      fgColor = `rgb(${interpolate(229, 38, progress)}, ${interpolate(229, 38, progress)}, ${interpolate(229, 38, progress)})`;
      widgetBg = `rgb(${interpolate(23, 245, progress)}, ${interpolate(23, 245, progress)}, ${interpolate(23, 245, progress)})`;
      mutedColor = `rgb(${interpolate(163, 115, progress)}, ${interpolate(163, 115, progress)}, ${interpolate(163, 115, progress)})`;
    } else if (currentMinutes < noon) {
      // Morning to noon
      bgColor = "rgb(250, 250, 250)";  // neutral-50
      fgColor = "rgb(38, 38, 38)";     // neutral-800
      widgetBg = "rgb(245, 245, 245)"; // neutral-100
      mutedColor = "rgb(115, 115, 115)"; // neutral-500
    } else if (currentMinutes < sunset) {
      // Afternoon
      bgColor = "rgb(255, 255, 255)";  // white
      fgColor = "rgb(0, 0, 0)";        // black
      widgetBg = "rgb(250, 250, 250)"; // neutral-50
      mutedColor = "rgb(115, 115, 115)"; // neutral-500
    } else if (currentMinutes < dusk) {
      // Sunset transition
      const progress = (currentMinutes - sunset) / (dusk - sunset);
      bgColor = `rgb(${interpolate(255, 38, progress)}, ${interpolate(255, 38, progress)}, ${interpolate(255, 38, progress)})`;
      fgColor = `rgb(${interpolate(0, 245, progress)}, ${interpolate(0, 245, progress)}, ${interpolate(0, 245, progress)})`;
      widgetBg = `rgb(${interpolate(250, 64, progress)}, ${interpolate(250, 64, progress)}, ${interpolate(250, 64, progress)})`;
      mutedColor = `rgb(${interpolate(115, 212, progress)}, ${interpolate(115, 212, progress)}, ${interpolate(115, 212, progress)})`;
    } else if (currentMinutes < night) {
      // Dusk to night
      const progress = (currentMinutes - dusk) / (night - dusk);
      bgColor = `rgb(${interpolate(38, 10, progress)}, ${interpolate(38, 10, progress)}, ${interpolate(38, 10, progress)})`;
      fgColor = `rgb(${interpolate(245, 229, progress)}, ${interpolate(245, 229, progress)}, ${interpolate(245, 229, progress)})`;
      widgetBg = `rgb(${interpolate(64, 23, progress)}, ${interpolate(64, 23, progress)}, ${interpolate(64, 23, progress)})`;
      mutedColor = `rgb(${interpolate(212, 163, progress)}, ${interpolate(212, 163, progress)}, ${interpolate(212, 163, progress)})`;
    } else {
      // Night
      bgColor = "rgb(10, 10, 10)";     // neutral-950
      fgColor = "rgb(229, 229, 229)";  // neutral-200
      widgetBg = "rgb(23, 23, 23)";    // neutral-900
      mutedColor = "rgb(163, 163, 163)"; // neutral-400
    }

    return { bgColor, fgColor, widgetBg, mutedColor };
  }, [time]);

  return (
    <div
      className="w-screen h-screen p-8 font-mono overflow-hidden transition-all duration-1000"
      style={{ backgroundColor: theme.bgColor }}
    >
      <div className="w-full h-full flex flex-col gap-6">
        {/* Main section - Clock centered */}
        <div className="flex-1 flex items-center justify-center">
          <div
            className="text-[24vw] font-bold leading-none flex transition-colors duration-1000"
            style={{ color: theme.fgColor }}
          >
            <AnimatePresence mode="popLayout">
              {hours.split("").map((digit, index) => (
                <motion.span
                  key={`hour-${index}-${digit}`}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {digit}
                </motion.span>
              ))}
            </AnimatePresence>
            <span className="mx-4">:</span>
            <AnimatePresence mode="popLayout">
              {minutes.split("").map((digit, index) => (
                <motion.span
                  key={`min-${index}-${digit}`}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {digit}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom row - 4 widgets */}
        <div className="h-56 flex gap-6">
          {/* Weather Widget */}
          <div
            className="flex-1 p-6 overflow-hidden transition-colors duration-1000"
            style={{ backgroundColor: theme.widgetBg }}
          >
            <Weather theme={theme} />
          </div>
          {/* BART Widget */}
          <div
            className="flex-1 p-6 overflow-hidden transition-colors duration-1000"
            style={{ backgroundColor: theme.widgetBg }}
          >
            <Bart theme={theme} />
          </div>
          {/* Widget 3 */}
          <div
            className="flex-1 transition-colors duration-1000"
            style={{ backgroundColor: theme.widgetBg }}
          ></div>
          {/* Widget 4 */}
          <div
            className="flex-1 transition-colors duration-1000"
            style={{ backgroundColor: theme.widgetBg }}
          ></div>
        </div>
      </div>
    </div>
  );
}

export default App;
