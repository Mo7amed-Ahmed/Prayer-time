import React, { useState, useEffect } from "react";
import Prayer from "./prayer";
import AOS from "aos";
import "aos/dist/aos.css";

function App() {
  const [city, setCity] = useState("cairo");
  const [prayerTimes, setPrayerTimes] = useState(null);
  const [currentDate, setCurrentDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPrayer, setCurrentPrayer] = useState("");
  const [nextPrayer, setNextPrayer] = useState("");

  // City mapping for API calls
  const cityMapping = {
    cairo: "Cairo",
    alex: "Alexandria",
    giza: "Giza",
    qalyubia: "Qalyubia",
    Asyut: "Asyut",
    Sohag: "Sohag",
    Daqahliyya: "Mansoura",
  };

  useEffect(() => {
    AOS.init({ duration: 1500 });
  }, []);

  // Function to format date in Arabic
  const formatArabicDate = () => {
    const arabicMonths = [
      "يناير",
      "فبراير",
      "مارس",
      "أبريل",
      "مايو",
      "يونيو",
      "يوليو",
      "أغسطس",
      "سبتمبر",
      "أكتوبر",
      "نوفمبر",
      "ديسمبر",
    ];

    const now = new Date();

    const day = now.getDate().toString().padStart(2, "0");
    const month = arabicMonths[now.getMonth()];
    const year = now.getFullYear();

    return `${day} ${month} ${year}`;
  };

  // Update date every minute to ensure it's always current
  useEffect(() => {
    const updateDate = () => {
      setCurrentDate(formatArabicDate());
    };
    
    // Update immediately
    updateDate();
    
    // Update every minute
    const dateInterval = setInterval(updateDate, 60000);
    
    return () => clearInterval(dateInterval);
  }, []);

  // Function to convert prayer time to minutes for comparison
  const timeToMinutes = (timeString) => {
    // Handle 24-hour format (HH:MM)
    const timeParts = timeString.split(":");
    const hours = parseInt(timeParts[0]);
    const minutes = parseInt(timeParts[1]);
    
    return hours * 60 + minutes;
  };

  // Function to determine current and next prayer
  const getCurrentAndNextPrayer = (times) => {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const prayers = [
      { name: "الفجر", time: times.Fajr, key: "fajr" },
      { name: "الظهر", time: times.Dhuhr, key: "dhuhr" },
      { name: "العصر", time: times.Asr, key: "asr" },
      { name: "المغرب", time: times.Maghrib, key: "maghrib" },
      { name: "العشاء", time: times.Isha, key: "isha" },
    ];

    // Convert prayer times to minutes and sort them
    const prayerMinutes = prayers.map((prayer) => ({
      ...prayer,
      minutes: timeToMinutes(prayer.time),
    })).sort((a, b) => a.minutes - b.minutes);

    let currentPrayerName = "";
    let nextPrayerName = "";

    // Find the current prayer period and next prayer
    for (let i = 0; i < prayerMinutes.length; i++) {
      const currentPrayer = prayerMinutes[i];
      const nextPrayerIndex = (i + 1) % prayerMinutes.length;
      const nextPrayerTime = prayerMinutes[nextPrayerIndex];

      // Check if we're in the time period for this prayer
      if (i === prayerMinutes.length - 1) {
        // Last prayer (Isha) - check if current time is after Isha or before Fajr
        if (currentMinutes >= currentPrayer.minutes || currentMinutes < prayerMinutes[0].minutes) {
          currentPrayerName = currentPrayer.key;
          nextPrayerName = prayerMinutes[0].key; // Next is Fajr
          break;
        }
      } else {
        // Other prayers - check if current time is between this prayer and the next
        if (currentMinutes >= currentPrayer.minutes && currentMinutes < nextPrayerTime.minutes) {
          currentPrayerName = currentPrayer.key;
          nextPrayerName = nextPrayerTime.key;
          break;
        }
      }
    }

    // If no current prayer found, we're before Fajr
    if (!currentPrayerName) {
      currentPrayerName = prayerMinutes[prayerMinutes.length - 1].key; // Isha from previous day
      nextPrayerName = prayerMinutes[0].key; // Fajr
    }

    return { currentPrayerName, nextPrayerName };
  };

  // Function to fetch prayer times from API
  const fetchPrayerTimes = async (selectedCity) => {
    try {
      setLoading(true);
      setError(null);

      const cityName = cityMapping[selectedCity];
      const today = new Date().toISOString().split("T")[0]; // Get today's date in YYYY-MM-DD format

      const response = await fetch(
        `https://api.aladhan.com/v1/timingsByCity?city=${cityName}&country=Egypt&method=5`
      );

      if (!response.ok) {
        throw new Error("فشل في جلب أوقات الصلاة");
      }

      const data = await response.json();

      if (data.code === 200) {
        setPrayerTimes(data.data.timings);
        setCurrentDate(formatArabicDate());
        
        // Update current and next prayer
        const { currentPrayerName, nextPrayerName } = getCurrentAndNextPrayer(data.data.timings);
        setCurrentPrayer(currentPrayerName);
        setNextPrayer(nextPrayerName);
      } else {
        throw new Error("خطأ في البيانات المستلمة");
      }
    } catch (err) {
      setError(err.message);
      console.error("Error fetching prayer times:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch prayer times when component mounts or city changes
  useEffect(() => {
    fetchPrayerTimes(city);
    
    // Set up daily refresh at midnight
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 1, 0, 0); // 00:01 AM next day
    
    const msUntilMidnight = tomorrow.getTime() - now.getTime();
    
    const midnightTimeout = setTimeout(() => {
      fetchPrayerTimes(city);
      
      // Set up daily interval after first midnight refresh
      const dailyInterval = setInterval(() => {
        fetchPrayerTimes(city);
      }, 24 * 60 * 60 * 1000); // Every 24 hours
      
      return () => clearInterval(dailyInterval);
    }, msUntilMidnight);
    
    return () => clearTimeout(midnightTimeout);
  }, [city]);

  // Update current/next prayer every minute
  useEffect(() => {
    if (prayerTimes) {
      // Debug: Log current time and prayer times
      const now = new Date();
      console.log('Current time:', now.toLocaleTimeString('ar-EG'));
      console.log('Current time (24h):', `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`);
      console.log('Prayer times from API:', prayerTimes);
      
      const { currentPrayerName, nextPrayerName } = getCurrentAndNextPrayer(prayerTimes);
      console.log('Current prayer:', currentPrayerName, 'Next prayer:', nextPrayerName);
      
      // Set initial values
      setCurrentPrayer(currentPrayerName);
      setNextPrayer(nextPrayerName);
      
      const interval = setInterval(() => {
        const { currentPrayerName, nextPrayerName } = getCurrentAndNextPrayer(prayerTimes);
        setCurrentPrayer(currentPrayerName);
        setNextPrayer(nextPrayerName);
      }, 60000); // Update every minute

      return () => clearInterval(interval);
    }
  }, [prayerTimes]);

  return (
    <section>
      <h1 className="tt" data-aos="fade-down">
        ~ أوقات الصلاة ~
      </h1>

      <div className="cont" data-aos="fade-up">
        <div className="top">
          <div className="city">
            <h3>المدينه</h3>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              disabled={loading}
            >
              <option value="cairo">القاهره</option>
              <option value="alex">الاسكندريه</option>
              <option value="giza">الجيزه</option>
              <option value="qalyubia">القليوبيه</option>
              <option value="Asyut">اسيوط</option>
              <option value="Sohag">سوهاج</option>
              <option value="Daqahliyya">الدقهليه</option>
            </select>
          </div>

          <div className="data">
            <h3>التاريخ</h3>
            <h4>{loading ? "جاري التحميل..." : currentDate || "غير متوفر"}</h4>
          </div>
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <h3>جاري تحميل أوقات الصلاة...</h3>
          </div>
        ) : error ? (
          <div className="error-container">
            <div className="error-icon">⚠️</div>
            <h3>خطأ: {error}</h3>
            <button
              className="retry-button"
              onClick={() => fetchPrayerTimes(city)}
            >
              <span>🔄</span>
              إعادة المحاولة
            </button>
          </div>
        ) : prayerTimes ? (
          <>
            <Prayer name="الفجر" time={prayerTimes.Fajr} isNext={nextPrayer === 'fajr'} isCurrent={currentPrayer === 'fajr'} />
            <Prayer name="الظهر" time={prayerTimes.Dhuhr} isNext={nextPrayer === 'dhuhr'} isCurrent={currentPrayer === 'dhuhr'} />
            <Prayer name="العصر" time={prayerTimes.Asr} isNext={nextPrayer === 'asr'} isCurrent={currentPrayer === 'asr'} />
            <Prayer name="المغرب" time={prayerTimes.Maghrib} isNext={nextPrayer === 'maghrib'} isCurrent={currentPrayer === 'maghrib'} />
            <Prayer name="العشاء" time={prayerTimes.Isha} isNext={nextPrayer === 'isha'} isCurrent={currentPrayer === 'isha'} />
          </>
        ) : (
          <div style={{ textAlign: "center", padding: "20px", color: "#fff" }}>
            <h3>لا توجد بيانات متاحة</h3>
          </div>
        )}
      </div>
    </section>
  );
}

export default App;
