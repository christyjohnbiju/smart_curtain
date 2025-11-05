import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { database, ref, onValue, set } from "../lib/firebaseConfig";
import axios from "axios";

const HomeScreen = () => {
  const [curtainStatus, setCurtainStatus] = useState<number | null>(null);
  const [openTime, setOpenTime] = useState(new Date());
  const [closeTime, setCloseTime] = useState(new Date());
  const [showPicker, setShowPicker] = useState<string | null>(null);
  const [location, setLocation] = useState("");
  const [weather, setWeather] = useState<any>(null);

  useEffect(() => {
    const curtainRef = ref(database, "/curtain");
    onValue(curtainRef, (snapshot) => {
      setCurtainStatus(snapshot.val());
    });

    const scheduleRef = ref(database, "/schedule");
    onValue(scheduleRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        if (data.open && data.close) {
          setOpenTime(convertToDate(data.open));
          setCloseTime(convertToDate(data.close));
        }
      }
    });

    const locationRef = ref(database, "/location");
    onValue(locationRef, (snapshot) => {
      if (snapshot.exists()) {
        setLocation(snapshot.val());
        fetchWeather(snapshot.val());
      }
    });
  }, []);

  const updateCurtainStatus = (status: number) => {
    set(ref(database, "/curtain"), status)
      .then(() => console.log("Curtain status updated to:", status))
      .catch((error) => console.error("Firebase update failed:", error));
  };

  const updateSchedule = (type: string, selectedTime: Date) => {
    if (!selectedTime) return;
    const formattedTime = selectedTime.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
    set(ref(database, `/schedule/${type}`), formattedTime)
      .then(() => console.log(`Updated ${type} time:`, formattedTime))
      .catch((error) => console.error("Firebase update failed:", error));
    setShowPicker(null);
  };

  const convertToDate = (timeString: string) => {
    const [hours, minutes] = timeString.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  };

  const fetchWeather = (city: string) => {
    const apiKey = "73dbb951447cc2461fc0a47e94b0ff63";
    axios
      .get(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
      )
      .then((response) => {
        setWeather(response.data);
      })
      .catch((error) => console.error("Weather fetch failed:", error));
  };

  const updateLocation = () => {
    set(ref(database, "/location"), location)
      .then(() => fetchWeather(location))
      .catch((error) => console.error("Firebase update failed:", error));
  };

  const adaptCurtainToWeather = () => {
    if (!weather) return;
    if (weather.weather[0].main === "Clear") updateCurtainStatus(0);
    else updateCurtainStatus(1);
  };

  return (
    <View style={styles.container}>
      <View style={styles.statusContainer}>
        <Text style={styles.status}>
          Curtain is {curtainStatus === 0 ? "Open" : "Closed"}
        </Text>
        <TouchableOpacity
          style={[
            styles.button,
            curtainStatus === 0 ? styles.closeButton : styles.openButton,
          ]}
          onPress={() => updateCurtainStatus(curtainStatus === 0 ? 1 : 0)}
        >
          <Text style={styles.buttonText}>
            {curtainStatus === 0 ? "Close Curtain" : "Open Curtain"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.scheduleContainer}>
        <Text style={styles.subtitle}>Schedule Curtain Operation</Text>
        <View style={styles.timeRow}>
          <Text style={styles.timeText}>
            Opens at: {openTime.toTimeString().slice(0, 5)}
          </Text>
          <TouchableOpacity
            style={styles.timeButton}
            onPress={() => setShowPicker("open")}
          >
            <Text style={styles.buttonText}>Change Time</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.timeRow}>
          <Text style={styles.timeText}>
            Closes at: {closeTime.toTimeString().slice(0, 5)}
          </Text>
          <TouchableOpacity
            style={styles.timeButton}
            onPress={() => setShowPicker("close")}
          >
            <Text style={styles.buttonText}>Change Time</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.weatherContainer}>
        <Text style={styles.subtitle}>Weather</Text>
        {weather && (
          <Text style={styles.weatherText}>
            {weather.name}: {weather.main.temp}°C, {weather.weather[0].main}
          </Text>
        )}
        <TextInput
          style={styles.input}
          placeholder="Enter City"
          value={location}
          onChangeText={setLocation}
        />
        <TouchableOpacity style={styles.timeButton} onPress={updateLocation}>
          <Text style={styles.buttonText}>Set Location</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.adaptButton} onPress={adaptCurtainToWeather}>
          <Text style={styles.buttonText}>Adapt to Weather</Text>
        </TouchableOpacity>
      </View>

      {/* Cross-platform Time Picker */}
      {showPicker &&
        (Platform.OS === "web" ? (
          <input
            type="time"
            onChange={(e) => {
              const [h, m] = e.target.value.split(":").map(Number);
              const selected = new Date();
              selected.setHours(h, m, 0, 0);
              updateSchedule(showPicker, selected);
              setShowPicker(null);
            }}
            style={{
              marginTop: 10,
              border: "1px solid #ccc",
              padding: 10,
              borderRadius: 8,
            }}
          />
        ) : (
          <DateTimePicker
            value={showPicker === "open" ? openTime : closeTime}
            mode="time"
            is24Hour={true}
            display="default"
            onChange={(event, selectedTime) => {
              if (event.type === "set" && selectedTime) {
                updateSchedule(showPicker, selectedTime);
              }
              setShowPicker(null);
            }}
          />
        ))}
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#f0f0f5",
    padding: 20,
  },
  statusContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    width: "90%",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },
  status: {
    fontSize: 18,
    marginBottom: 10,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: "center",
    width: "80%",
  },
  openButton: {
    backgroundColor: "#4CAF50",
  },
  closeButton: {
    backgroundColor: "#ff4d4d",
  },
  buttonText: {
    fontSize: 16,
    color: "white",
    fontWeight: "bold",
  },
  scheduleContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    width: "90%",
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  timeText: {
    fontSize: 16,
    color: "#333",
  },
  timeButton: {
    backgroundColor: "#2196F3",
    padding: 10,
    borderRadius: 8,
  },
  weatherContainer: {
    marginTop: 20,
    paddingHorizontal: 70,
    paddingVertical: 20,
    backgroundColor: "#fff",
    borderRadius: 10,
    alignItems: "center",
  },
  weatherText: {
    fontSize: 18,
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    paddingHorizontal: 30,
    borderRadius: 8,
    width: "90%",
    marginBottom: 10,
  },
  adaptButton: {
    backgroundColor: "#ff9800",
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },
});
